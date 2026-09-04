import {describe,expect,it} from "vitest";
import {PDFDocument} from "pdf-lib";
import {buildResumePdf,organizeResumeContent} from "@/lib/resume-pdf";
import type {CareerFact} from "@/lib/types";

const fact=(kind:CareerFact["kind"],label:string,detail:string,index:number):CareerFact=>({id:`fact-${index}`,kind,label,detail,sourceExcerpt:detail,confidence:0.98,verificationState:"verified",usable:true});

describe("buildResumePdf",()=>{
  it("repairs legacy role facts, groups bullets, and derives only explicit technologies",()=>{
    const facts:CareerFact[]=[
      fact("project","Medical Imaging Systems Engineer","Built DICOM and PACS workflows with Orthanc and React.js.",1),
      fact("project","Medical Imaging Systems Engineer","Integrated HL7 interfaces with Mirth Connect.",2),
      fact("project","DICOM Study Router","Routed imaging studies across hospital systems.",3),
      fact("education","Education","Bachelor of Science in Computer Science from Muhammad Ali Jinnah University, Karachi.",4),
    ];
    const content=organizeResumeContent({facts,highlights:[]});
    expect(content.experience).toEqual([{label:"Medical Imaging Systems Engineer",details:["Built DICOM and PACS workflows with Orthanc and React.js.","Integrated HL7 interfaces with Mirth Connect."]}]);
    expect(content.projects).toEqual([{label:"DICOM Study Router",details:["Routed imaging studies across hospital systems."]}]);
    expect(content.skills).toContain("Healthcare & Imaging: DICOM, PACS, HL7, Mirth Connect, Orthanc");
    expect(content.skills).toContain("Software Development: React.js");
    expect(content.education).toEqual([{label:"Bachelor of Science in Computer Science",details:["Muhammad Ali Jinnah University, Karachi"]}]);
  });

  it("creates a readable, paginated A4 resume with metadata",async()=>{
    const facts:CareerFact[]=[fact("skill","Frontend","React, TypeScript, Next.js, JavaScript, HTML, and CSS.",1),fact("employment","Senior Frontend Engineer - Orbit Systems","Built accessible product interfaces and improved page-load performance by 35% through bundle and rendering optimization.",2),fact("project","Design system","Created reusable interface components with documented states and accessibility coverage.",3),fact("achievement","Performance improvement","Improved page-load performance by 35%.",4),fact("education","BS Computer Science","Muhammad Ali Jinnah University, Karachi.",5),...Array.from({length:14},(_,index)=>fact("employment",`Software Engineer ${index+1}`,"Delivered production software, collaborated across engineering and product, and maintained reliable release workflows with measurable outcomes.",index+10))];
    const bytes=await buildResumePdf({name:"Muhammad Moiz",headline:"Software Engineer | Medical Imaging & Healthcare Systems",email:"moiz@example.com",phone:"+92 311 0000000",location:"Karachi, Pakistan",linkedinUrl:"https://linkedin.com/in/muhammad-moiz",facts,highlights:[{section:"summary",text:"Software engineer building reliable, user-focused systems with verified experience across frontend, healthcare, and automation."}]});
    const pdf=await PDFDocument.load(bytes);
    expect(bytes.slice(0,4)).toEqual(new Uint8Array([37,80,68,70]));expect(pdf.getPageCount()).toBeGreaterThan(1);expect(pdf.getTitle()).toBe("Muhammad Moiz - Resume");
    for(const page of pdf.getPages()){const {width,height}=page.getSize();expect(width).toBeCloseTo(595.28,1);expect(height).toBeCloseTo(841.89,1)}
  });
});
