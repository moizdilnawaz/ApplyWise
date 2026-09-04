"use client";
import {useState} from "react";
import {Check,Copy} from "lucide-react";
import {Button} from "@/components/ui";
export function CopyButton({text}:{text:string}){const [copied,setCopied]=useState(false);async function copy(){await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1500)}return <Button variant="secondary" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?"Copied":"Copy"}</Button>}

