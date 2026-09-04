"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowRight} from "lucide-react";
import {Button} from "@/components/ui";

export function LogApplicationButton({jobId}:{jobId:string}){const router=useRouter();const [pending,setPending]=useState(false);const [error,setError]=useState("");async function log(){setPending(true);setError("");const response=await fetch("/api/applications/create",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jobId,status:"tailoring"})});const data=await response.json();if(response.ok)router.push(`/applications/${data.application.id}`);else{setError(data.error||"Could not log application");setPending(false)}}return <div><Button disabled={pending} onClick={log}>{pending?"Saving…":"Log application"}<ArrowRight size={17}/></Button>{error&&<p role="alert" className="mt-2 max-w-64 text-xs font-semibold text-[#a83f32]">{error}</p>}</div>}
