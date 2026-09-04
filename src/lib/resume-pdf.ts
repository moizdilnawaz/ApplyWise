import {PDFDocument,StandardFonts,rgb,type PDFFont,type PDFPage} from "pdf-lib";
import type {CareerFact} from "@/lib/types";

export interface ResumeHighlight{
  section:"summary"|"skills"|"experience"|"projects";
  text:string;
}

export interface ResumePdfInput{
  name:string;
  headline:string;
  email?:string;
  phone?:string;
  location?:string;
  linkedinUrl?:string;
  githubUrl?:string;
  portfolioUrl?:string;
  facts:CareerFact[];
  highlights:ResumeHighlight[];
}

export interface ResumeEntry{
  label:string;
  details:string[];
}

export interface ResumeSections{
  summary:string[];
  skills:string[];
  experienceHighlights:string[];
  experience:ResumeEntry[];
  projectHighlights:string[];
  projects:ResumeEntry[];
  achievements:string[];
  education:ResumeEntry[];
  certifications:ResumeEntry[];
}

const PAGE_WIDTH=595.28;
const PAGE_HEIGHT=841.89;
const MARGIN_X=46;
const TOP=798;
const BOTTOM=42;
const CONTENT_WIDTH=PAGE_WIDTH-MARGIN_X*2;
const NAVY=rgb(0.08,0.13,0.24);
const ACCENT=rgb(0.25,0.23,0.78);
const TEXT=rgb(0.14,0.15,0.18);
const MUTED=rgb(0.34,0.36,0.41);
const RULE=rgb(0.72,0.73,0.78);
const BODY_SIZE=8.7;
const BODY_LINE=11.5;

type Fonts={regular:PDFFont;bold:PDFFont};
type Layout={pdf:PDFDocument;fonts:Fonts;pages:PDFPage[];page:PDFPage;y:number};

function safeText(value:string){
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g,"")
    .replace(/[\u2010-\u2015\u2212]/g,"-")
    .replace(/[\u2018\u2019]/g,"'")
    .replace(/[\u201c\u201d]/g,'"')
    .replace(/[\u2022\u25cf\u00b7]/g,"-")
    .replace(/[^\x20-\x7e\xa0-\xff]/g,"")
    .replace(/\s+/g," ")
    .trim();
}

function compactUrl(value:string){return safeText(value).replace(/^https?:\/\/(www\.)?/i,"").replace(/\/$/,"")}

function splitLongToken(token:string,font:PDFFont,size:number,maxWidth:number){
  if(font.widthOfTextAtSize(token,size)<=maxWidth)return [token];
  const parts:string[]=[];let part="";
  for(const char of token){const next=part+char;if(part&&font.widthOfTextAtSize(next,size)>maxWidth){parts.push(part);part=char}else part=next}
  if(part)parts.push(part);return parts;
}

function wrapText(value:string,font:PDFFont,size:number,maxWidth:number){
  const text=safeText(value);if(!text)return [];
  const tokens=text.split(" ").flatMap(token=>splitLongToken(token,font,size,maxWidth));
  const lines:string[]=[];let line="";
  for(const token of tokens){const next=line?`${line} ${token}`:token;if(line&&font.widthOfTextAtSize(next,size)>maxWidth){lines.push(line);line=token}else line=next}
  if(line)lines.push(line);return lines;
}

function newPage(layout:Layout){const page=layout.pdf.addPage([PAGE_WIDTH,PAGE_HEIGHT]);layout.pages.push(page);layout.page=page;layout.y=TOP}
function ensure(layout:Layout,height:number){if(layout.y-height<BOTTOM){newPage(layout);return true}return false}

function drawLines(layout:Layout,lines:string[],options:{x?:number;size?:number;lineHeight?:number;font?:PDFFont;color?:ReturnType<typeof rgb>;gapAfter?:number}={}){
  const x=options.x??MARGIN_X,size=options.size??BODY_SIZE,lineHeight=options.lineHeight??BODY_LINE,font=options.font??layout.fonts.regular,color=options.color??TEXT;
  ensure(layout,lines.length*lineHeight+(options.gapAfter??0));
  for(const line of lines){layout.page.drawText(line,{x,y:layout.y,size,font,color});layout.y-=lineHeight}
  layout.y-=options.gapAfter??0;
}

function drawSection(layout:Layout,title:string,firstItemHeight=18){
  ensure(layout,24+Math.min(firstItemHeight,90));
  layout.y-=4;
  layout.page.drawText(title,{x:MARGIN_X,y:layout.y,size:9.4,font:layout.fonts.bold,color:NAVY});
  const titleWidth=layout.fonts.bold.widthOfTextAtSize(title,9.4);
  layout.page.drawLine({start:{x:MARGIN_X+titleWidth+10,y:layout.y+2.5},end:{x:MARGIN_X+CONTENT_WIDTH,y:layout.y+2.5},thickness:0.9,color:ACCENT});
  layout.y-=15;
}

function paragraphHeight(text:string,font:PDFFont,size=BODY_SIZE,width=CONTENT_WIDTH){return wrapText(text,font,size,width).length*BODY_LINE+4}
function drawParagraph(layout:Layout,text:string,gapAfter=5){drawLines(layout,wrapText(text,layout.fonts.regular,BODY_SIZE,CONTENT_WIDTH),{gapAfter})}
function bulletHeight(text:string,fonts:Fonts){return wrapText(text,fonts.regular,BODY_SIZE,CONTENT_WIDTH-18).length*BODY_LINE+2}

function drawBullet(layout:Layout,text:string){
  const lines=wrapText(text,layout.fonts.regular,BODY_SIZE,CONTENT_WIDTH-18);if(!lines.length)return;
  ensure(layout,lines.length*BODY_LINE+2);
  layout.page.drawText("-",{x:MARGIN_X+2,y:layout.y,size:BODY_SIZE,font:layout.fonts.bold,color:ACCENT});
  layout.page.drawText(lines[0],{x:MARGIN_X+13,y:layout.y,size:BODY_SIZE,font:layout.fonts.regular,color:TEXT});layout.y-=BODY_LINE;
  for(const line of lines.slice(1)){layout.page.drawText(line,{x:MARGIN_X+13,y:layout.y,size:BODY_SIZE,font:layout.fonts.regular,color:TEXT});layout.y-=BODY_LINE}
  layout.y-=2;
}

function entryHeight(entry:ResumeEntry,fonts:Fonts,bulleted=true){
  const heading=wrapText(entry.label,fonts.bold,9.8,CONTENT_WIDTH).length*12.6;
  const details=entry.details.reduce((height,detail)=>height+(bulleted?bulletHeight(detail,fonts):paragraphHeight(detail,fonts.regular)),0);
  return heading+details+4;
}

function drawEntryHeading(layout:Layout,label:string,continued=false){
  const text=continued?`${label} (continued)`:label;
  drawLines(layout,wrapText(text,layout.fonts.bold,9.8,CONTENT_WIDTH),{size:9.8,lineHeight:12.6,font:layout.fonts.bold,color:NAVY,gapAfter:1});
}

function drawEntry(layout:Layout,entry:ResumeEntry,sectionTitle:string,bulleted=true){
  const height=entryHeight(entry,layout.fonts,bulleted);
  if(height<PAGE_HEIGHT-TOP+BOTTOM&&ensure(layout,height))drawSection(layout,`${sectionTitle} - CONTINUED`,height);
  drawEntryHeading(layout,entry.label);
  for(const detail of entry.details){
    const detailHeight=bulleted?bulletHeight(detail,layout.fonts):paragraphHeight(detail,layout.fonts.regular);
    if(ensure(layout,detailHeight+18)){drawSection(layout,`${sectionTitle} - CONTINUED`,detailHeight+18);drawEntryHeading(layout,entry.label,true)}
    if(bulleted)drawBullet(layout,detail);else drawParagraph(layout,detail,3);
  }
  layout.y-=4;
}

function uniqueTexts(values:string[]){
  const seen=new Set<string>();
  return values.map(safeText).filter(value=>{const normalized=value.toLowerCase();if(!normalized||seen.has(normalized))return false;seen.add(normalized);return true});
}

function splitDetails(value:string){
  const raw=value.split(/\r?\n|[\u2022\u25cf]\s*/).map(safeText).filter(Boolean);
  return raw.length?raw:[safeText(value)].filter(Boolean);
}

function groupFacts(facts:CareerFact[]):ResumeEntry[]{
  const groups=new Map<string,ResumeEntry>();
  for(const fact of facts){
    const label=safeText(fact.label)||"Relevant experience",key=label.toLowerCase();
    const current=groups.get(key)??{label,details:[]};
    current.details=uniqueTexts([...current.details,...splitDetails(fact.detail)]);
    groups.set(key,current);
  }
  return [...groups.values()];
}

function looksLikeRoleLabel(label:string){
  const primary=safeText(label).split(/\s+(?:\||-|@)\s+/)[0];
  return /\b(engineer|developer|manager|analyst|architect|consultant|specialist|intern|designer|administrator|director|officer|technician)$/i.test(primary);
}

const technologyGroups=[
  {label:"Healthcare & Imaging",items:[
    ["DICOM",/\bdicom\b/i],["PACS",/\bpacs\b/i],["HL7",/\bhl7\b/i],["FHIR",/\bfhir\b/i],["Mirth Connect",/\bmirth connect\b/i],["Orthanc",/\borthanc\b/i],["DCM4CHEE",/\bdcm4chee\b/i],
  ]},
  {label:"Software Development",items:[
    ["ASP.NET Core",/\basp\.net core\b/i],[".NET Core",/\.net core\b/i],[".NET",/\.net\b(?!\s+core)/i],["React.js",/\breact(?:\.js)?\b/i],["Next.js",/\bnext\.js\b/i],["Blazor Server",/\bblazor server\b/i],["REST APIs",/\brest apis?\b/i],["TypeScript",/\btypescript\b/i],["JavaScript",/\bjavascript\b/i],["Python",/\bpython\b/i],["C#",/\bc#\b/i],["C++",/\bc\+\+\b/i],["Java",/\bjava\b/i],["Dart",/\bdart\b/i],["PostgreSQL",/\bpostgresql\b/i],
  ]},
  {label:"Mobile & Interactive",items:[
    ["Unity Engine",/\bunity(?: engine)?\b/i],["Android",/\bandroid\b/i],["iOS",/\bios\b/i],["VR",/\bvr\b/i],["Real-time multiplayer",/\breal-time multiplayer\b/i],
  ]},
] as const;

function derivedTechnologyLines(facts:CareerFact[]){
  const source=facts.map(fact=>`${fact.label} ${fact.detail}`).join(" ");
  return technologyGroups.flatMap(group=>{
    const values=group.items.filter(([,pattern])=>pattern.test(source)).map(([label])=>label);
    return values.length?[`${group.label}: ${values.join(", ")}`]:[];
  });
}

function educationEntry(fact:CareerFact):ResumeEntry{
  const label=safeText(fact.label),detail=safeText(fact.detail);
  if(/^education$/i.test(label)){
    const match=/^(.*?)\s+from\s+(.+?)[.]?$/.exec(detail);
    if(match)return {label:safeText(match[1]),details:[safeText(match[2])]};
  }
  return {label:label||"Education",details:splitDetails(detail)};
}

export function organizeResumeContent(input:Pick<ResumePdfInput,"facts"|"highlights">):ResumeSections{
  const facts=input.facts.filter(fact=>fact.verificationState==="verified"&&fact.usable);
  const highlights={
    summary:uniqueTexts(input.highlights.filter(item=>item.section==="summary").map(item=>item.text)),
    skills:uniqueTexts(input.highlights.filter(item=>item.section==="skills").map(item=>item.text)),
    experience:uniqueTexts(input.highlights.filter(item=>item.section==="experience").map(item=>item.text)),
    projects:uniqueTexts(input.highlights.filter(item=>item.section==="projects").map(item=>item.text)),
  };
  const projectFacts=facts.filter(fact=>fact.kind==="project");
  const legacyEmployment=projectFacts.filter(fact=>looksLikeRoleLabel(fact.label));
  const actualProjects=projectFacts.filter(fact=>!looksLikeRoleLabel(fact.label));
  const skillFacts=facts.filter(fact=>fact.kind==="skill");
  const explicitSkills=skillFacts.map(fact=>`${safeText(fact.label)}: ${safeText(fact.detail)}`);
  const skills=uniqueTexts([...highlights.skills,...explicitSkills,...derivedTechnologyLines(facts)]);
  return {
    summary:highlights.summary,
    skills,
    experienceHighlights:highlights.experience,
    experience:groupFacts([...facts.filter(fact=>fact.kind==="employment"),...legacyEmployment]),
    projectHighlights:highlights.projects,
    projects:groupFacts(actualProjects),
    achievements:uniqueTexts(facts.filter(fact=>fact.kind==="achievement").map(fact=>`${fact.label}: ${fact.detail}`)),
    education:facts.filter(fact=>fact.kind==="education").map(educationEntry),
    certifications:groupFacts(facts.filter(fact=>fact.kind==="certification")),
  };
}

export async function buildResumePdf(input:ResumePdfInput){
  const pdf=await PDFDocument.create();
  const fonts={regular:await pdf.embedFont(StandardFonts.Helvetica),bold:await pdf.embedFont(StandardFonts.HelveticaBold)};
  const first=pdf.addPage([PAGE_WIDTH,PAGE_HEIGHT]);const layout:Layout={pdf,fonts,pages:[first],page:first,y:TOP};
  const name=safeText(input.name)||"ApplyWise User",headline=safeText(input.headline)||"Professional",content=organizeResumeContent(input);
  pdf.setTitle(`${name} - Resume`);pdf.setAuthor(name);pdf.setSubject("ATS-friendly professional resume");pdf.setCreator("ApplyWise");pdf.setProducer("ApplyWise");pdf.setKeywords([headline,"resume","professional experience","skills"]);

  drawLines(layout,wrapText(name.toUpperCase(),fonts.bold,21,CONTENT_WIDTH),{size:21,lineHeight:24,font:fonts.bold,color:NAVY,gapAfter:1});
  drawLines(layout,wrapText(headline,fonts.bold,10.8,CONTENT_WIDTH),{size:10.8,lineHeight:13.5,font:fonts.bold,color:TEXT,gapAfter:4});
  const contacts=uniqueTexts([input.phone??"",input.email??"",compactUrl(input.linkedinUrl??""),compactUrl(input.githubUrl??""),compactUrl(input.portfolioUrl??""),input.location??""]);
  if(contacts.length)drawLines(layout,wrapText(contacts.join(" | "),fonts.regular,8.2,CONTENT_WIDTH),{size:8.2,lineHeight:10.5,font:fonts.regular,color:MUTED,gapAfter:7});
  layout.page.drawLine({start:{x:MARGIN_X,y:layout.y},end:{x:MARGIN_X+CONTENT_WIDTH,y:layout.y},thickness:1.2,color:ACCENT});layout.y-=14;

  if(content.summary.length){drawSection(layout,"PROFESSIONAL SUMMARY",paragraphHeight(content.summary[0],fonts.regular));for(const item of content.summary)drawParagraph(layout,item)}

  if(content.skills.length){drawSection(layout,"TECHNICAL SKILLS",paragraphHeight(content.skills[0],fonts.regular));for(const item of content.skills)drawParagraph(layout,item,2)}

  if(content.experienceHighlights.length||content.experience.length){
    const firstHeight=content.experienceHighlights.length?bulletHeight(content.experienceHighlights[0],fonts):entryHeight(content.experience[0],fonts);drawSection(layout,"PROFESSIONAL EXPERIENCE",firstHeight);
    for(const item of content.experienceHighlights)drawBullet(layout,item);
    for(const entry of content.experience)drawEntry(layout,entry,"PROFESSIONAL EXPERIENCE");
  }

  if(content.projectHighlights.length||content.projects.length){
    const firstHeight=content.projectHighlights.length?bulletHeight(content.projectHighlights[0],fonts):entryHeight(content.projects[0],fonts);drawSection(layout,"SELECTED PROJECTS",firstHeight);
    for(const item of content.projectHighlights)drawBullet(layout,item);
    for(const entry of content.projects)drawEntry(layout,entry,"SELECTED PROJECTS");
  }

  if(content.achievements.length){drawSection(layout,"KEY ACHIEVEMENTS",bulletHeight(content.achievements[0],fonts));for(const item of content.achievements)drawBullet(layout,item)}

  if(content.education.length){drawSection(layout,"EDUCATION",entryHeight(content.education[0],fonts,false));for(const entry of content.education)drawEntry(layout,entry,"EDUCATION",false)}

  if(content.certifications.length){drawSection(layout,"CERTIFICATIONS",entryHeight(content.certifications[0],fonts,false));for(const entry of content.certifications)drawEntry(layout,entry,"CERTIFICATIONS",false)}

  for(const [index,page] of layout.pages.entries()){
    const footer=`${name} | Page ${index+1} of ${layout.pages.length}`,width=fonts.regular.widthOfTextAtSize(footer,7);
    page.drawText(footer,{x:(PAGE_WIDTH-width)/2,y:24,size:7,font:fonts.regular,color:RULE});
  }
  return pdf.save();
}
