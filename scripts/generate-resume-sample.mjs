import {mkdir,writeFile} from "node:fs/promises";
import {buildResumePdf} from "../src/lib/resume-pdf.ts";

const makeFact=(kind,label,detail,id)=>({id,kind,label,detail,sourceExcerpt:detail,confidence:0.98,verificationState:"verified",usable:true});
const stress=process.argv.includes("--stress");
const facts=[
  makeFact("project","Medical Imaging Systems Engineer","Designed and developed healthcare software systems for radiology and medical imaging workflows, supporting 500+ daily imaging studies across hospital networks.","job-1"),
  makeFact("project","Medical Imaging Systems Engineer","Engineered DICOM/PACS solutions using Orthanc and DCM4CHEE, improving study retrieval speed by 30%.","job-2"),
  makeFact("project","Medical Imaging Systems Engineer","Integrated HL7 systems with Mirth Connect, reducing manual data entry errors by 40%.","job-3"),
  makeFact("project","Medical Imaging Systems Engineer","Developed backend APIs and full-stack applications using .NET Core and React.js.","job-4"),
  makeFact("project","Medical Imaging Systems Engineer","Built automation systems for radiology workflows including study routing and report processing, eliminating 15+ hours per week of manual tasks.","job-4b"),
  makeFact("project","Medical Imaging Systems Engineer","Designed and deployed a DICOM Study Router to intelligently route imaging studies across multi-layered hospital systems with zero downtime.","job-4c"),
  makeFact("project","Senior Game Developer","Developed and optimized mobile games using Unity Engine, achieving 60 FPS on Android and iOS devices.","job-5"),
  makeFact("project","Senior Game Developer","Implemented real-time multiplayer networking and shipped two flagship titles.","job-6"),
  makeFact("project","Senior Game Developer","Collaborated on level design and production architecture for competitive mobile experiences.","job-6b"),
  makeFact("project","Junior Game Developer","Built mobile, web, and VR projects using Unity Engine in an Agile team.","job-7"),
  makeFact("project","Junior Game Developer","Contributed to interactive audio features, sprint planning, code reviews, and production build pipelines.","job-7b"),
  makeFact("project","Freelance Software Developer","Delivered custom software using .NET, .NET Core, React.js, Blazor Server, and Unity while managing client communication, development, and deployment.","job-8"),
  makeFact("education","Education","Bachelor of Science in Computer Science (BSCS) from Muhammad Ali Jinnah University, Karachi.","education-1"),
  ...(stress?Array.from({length:12},(_,index)=>makeFact("employment",`Additional Software Engineering Role ${index+1}`,"Delivered production software, collaborated with engineering and product partners, and maintained reliable release workflows across multiple customer-facing systems.",`stress-${index}`)):[]),
];

const output=stress?new URL("../tmp/pdfs/generated-resume/stress.pdf",import.meta.url):new URL("../output/pdf/applywise-ats-resume-sample.pdf",import.meta.url);
await mkdir(new URL("./",output),{recursive:true});
const bytes=await buildResumePdf({name:"Muhammad Moiz",headline:"Full Stack Engineer",email:"moiz.dilnawaz@gmail.com",phone:"+92 311 8977331",location:"Remote",linkedinUrl:"https://www.linkedin.com/in/muhammad-moiz-b57a92110/",facts,highlights:[]});
await writeFile(output,bytes);
