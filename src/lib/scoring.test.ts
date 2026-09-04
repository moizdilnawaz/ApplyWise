import {describe,expect,it} from "vitest";
import {calculateMatchScore} from "@/lib/scoring";
import type {Requirement} from "@/lib/types";
describe("calculateMatchScore",()=>{it("applies documented weights",()=>{const requirements:Requirement[]=[{id:"1",text:"A",category:"must_have",covered:true,evidenceFactIds:["f"]},{id:"2",text:"B",category:"must_have",covered:false,evidenceFactIds:[]},{id:"3",text:"C",category:"preferred",covered:true,evidenceFactIds:["f"]},{id:"4",text:"D",category:"responsibility",covered:true,evidenceFactIds:["f"]},{id:"5",text:"E",category:"keyword",covered:true,evidenceFactIds:["f"]}];expect(calculateMatchScore(requirements,80)).toEqual({overall:76,mustHave:50,preferred:100,responsibility:100,keywords:100,profile:80})});it("clamps profile completeness",()=>expect(calculateMatchScore([],140).profile).toBe(100))});

