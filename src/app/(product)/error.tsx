"use client";
import {AlertTriangle,RotateCcw} from "lucide-react";
import {Button,Panel} from "@/components/ui";
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <Panel className="mx-auto mt-16 max-w-xl p-8 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-[#fff1e5] text-[#b45309]"><AlertTriangle/></span><h1 className="mt-5 text-2xl font-semibold">This page could not load</h1><p className="mt-2 text-sm leading-6 text-[#707586]">Your data is safe. Try again or contact support if the problem continues.</p><Button className="mt-6" onClick={reset}><RotateCcw size={16}/>Try again</Button></Panel>}
