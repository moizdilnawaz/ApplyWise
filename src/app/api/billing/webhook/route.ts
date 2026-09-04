import {createHash,createHmac,timingSafeEqual} from "node:crypto";
import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
import {env} from "@/lib/env";
import {isIncomingSubscriptionNewer,normalizeSubscriptionStatus,planForVariant} from "@/lib/billing";
const eventSchema=z.object({meta:z.object({event_name:z.string(),custom_data:z.object({user_id:z.string().uuid().optional()}).optional()}).passthrough(),data:z.object({id:z.string(),attributes:z.record(z.string(),z.unknown())})});
export async function POST(request:Request){
  if(!env.LEMONSQUEEZY_WEBHOOK_SECRET||!env.NEXT_PUBLIC_SUPABASE_URL||!env.SUPABASE_SECRET_KEY)return Response.json({error:"Webhook not configured"},{status:503});
  const raw=await request.text();const signature=request.headers.get("x-signature")??"";const digest=createHmac("sha256",env.LEMONSQUEEZY_WEBHOOK_SECRET).update(raw).digest("hex");
  if(signature.length!==digest.length||!timingSafeEqual(Buffer.from(signature),Buffer.from(digest)))return Response.json({error:"Invalid signature"},{status:401});
  let event:z.infer<typeof eventSchema>;try{event=eventSchema.parse(JSON.parse(raw))}catch{return Response.json({error:"Malformed event"},{status:400})}
  const resourceId=event.data.id;const attrs=event.data.attributes;const eventName=event.meta.event_name;const payloadHash=createHash("sha256").update(raw).digest("hex");const eventId=`${resourceId}:${String(attrs.updated_at??payloadHash)}`;
  const admin=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});const identity={provider:"lemonsqueezy",provider_event_id:eventId,event_name:eventName};
  const {error:insertError}=await admin.from("webhook_events").insert({...identity,payload_sha256:payloadHash});
  if(insertError?.code==="23505"){const {data:existing}=await admin.from("webhook_events").select("processed_at").match(identity).single();if(existing?.processed_at)return Response.json({ok:true,duplicate:true})}else if(insertError)return Response.json({error:"Could not record event"},{status:500});
  try{
    if(eventName.startsWith("subscription_")){
      let userId=event.meta.custom_data?.user_id;
      if(!userId){const {data:known}=await admin.from("subscriptions").select("user_id").eq("provider_subscription_id",resourceId).maybeSingle();userId=known?.user_id}
      if(!userId)throw new Error("Subscription event is missing its user mapping");
      const incomingUpdatedAt=String(attrs.updated_at??new Date().toISOString());const {data:current,error:currentError}=await admin.from("subscriptions").select("provider_updated_at").eq("user_id",userId).maybeSingle();if(currentError)throw currentError;
      if(isIncomingSubscriptionNewer(current?.provider_updated_at,incomingUpdatedAt)){const {error:updateError}=await admin.from("subscriptions").upsert({user_id:userId,provider_subscription_id:resourceId,plan:planForVariant(attrs.variant_id,env.LEMONSQUEEZY_PRO_ANNUAL_VARIANT_ID),status:normalizeSubscriptionStatus(attrs.status),renews_at:attrs.renews_at??null,ends_at:attrs.ends_at??null,provider_updated_at:incomingUpdatedAt,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(updateError)throw updateError}
    }
    const {error:completeError}=await admin.from("webhook_events").update({processed_at:new Date().toISOString(),error:null,payload_sha256:payloadHash}).match(identity);if(completeError)throw completeError;return Response.json({ok:true});
  }catch(error){await admin.from("webhook_events").update({error:error instanceof Error?error.message:"Processing failed"}).match(identity);return Response.json({error:"Webhook processing failed"},{status:500})}
}
