import {afterEach,describe,expect,it,vi} from "vitest";
import {analyzeJob} from "@/lib/ai/provider";

const fact={
  id:"fact-react",
  kind:"skill" as const,
  label:"React",
  detail:"Built customer-facing products with React.",
  sourceExcerpt:"React product development",
  confidence:0.98,
  verificationState:"verified" as const,
  usable:true,
};

afterEach(()=>vi.unstubAllGlobals());

describe("Ollama structured provider",()=>{
  it("sends a JSON schema and validates the response",async()=>{
    const fetchMock=vi.fn(async(_url:unknown,init?:RequestInit)=>{
      const body=JSON.parse(String(init?.body)) as {format:{type?:string};options:{temperature:number};stream:boolean};
      expect(body.format.type).toBe("object");
      expect(body.options.temperature).toBe(0);
      expect(body.stream).toBe(false);
      return new Response(JSON.stringify({message:{content:JSON.stringify({
        role:"Frontend Engineer",
        company:"Orbit",
        location:"Remote",
        requirements:[{id:"req-1",text:"React",category:"must_have",covered:true,evidenceFactIds:["fact-react"]}],
        cautions:[],
      })}}),{status:200,headers:{"Content-Type":"application/json"}});
    });
    vi.stubGlobal("fetch",fetchMock);

    const result=await analyzeJob({
      description:"A role requiring React experience and ownership of customer-facing products.",
      company:"Orbit",
      role:"Frontend Engineer",
      location:"Remote",
      facts:[fact],
    });

    expect(result.requirements[0]?.evidenceFactIds).toEqual(["fact-react"]);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("rejects malformed model output",async()=>{
    vi.stubGlobal("fetch",vi.fn(async()=>new Response(JSON.stringify({message:{content:"not-json"}}),{status:200,headers:{"Content-Type":"application/json"}})));
    await expect(analyzeJob({
      description:"A sufficiently detailed frontend engineering role description.",
      company:"Orbit",
      role:"Frontend Engineer",
      location:"Remote",
      facts:[fact],
    })).rejects.toThrow("invalid JSON");
  });
});
