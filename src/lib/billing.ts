export function isIncomingSubscriptionNewer(current:string|null|undefined,incoming:string){return !current||new Date(incoming).getTime()>=new Date(current).getTime()}
export function planForVariant(variantId:unknown,annualVariantId:string|undefined){return annualVariantId&&String(variantId)===annualVariantId?"founding":"pro" as const}
export function normalizeSubscriptionStatus(value:unknown){const status=String(value??"inactive");return ["active","on_trial","past_due","paused","cancelled","expired","unpaid"].includes(status)?status:"inactive"}
