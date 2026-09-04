"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {Badge, GlassCard, MaterialIcon, Progress} from "@/components/ui";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("Muhammad");
  const [targetRole, setTargetRole] = useState("Senior Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState("senior");
  const [primaryGoal, setPrimaryGoal] = useState("job_search");
  const [uploading, setUploading] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);

  const handleFileUpload = () => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setFileUploaded(true);
    }, 1200);
  };

  const handleFinish = () => {
    // Navigate to After-Onboarding Profile Analysis (Module 14)
    router.push("/onboarding/analysis");
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8">
      {/* Step Progress Header */}
      <div className="space-y-3 text-center">
        <div className="flex justify-between items-center text-xs font-label font-bold text-on-surface-variant uppercase tracking-wider px-1">
          <span>Step {step} of 4</span>
          <span>{step === 1 ? "Basics" : step === 2 ? "Resume" : step === 3 ? "Evidence" : "Goals"}</span>
        </div>
        <Progress value={(step / 4) * 100} />
      </div>

      <GlassCard className="p-6 md:p-8 space-y-6 ai-glow-border">
        {/* STEP 1: Personal Basics */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface">Welcome to ApplyWise</h2>
              <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
                Let's set up your profile so we can tailor truthful resumes and calculate accurate job matches.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  What is your full name?
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-base text-xs md:text-sm"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  What is your target job title?
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                  className="input-base text-xs md:text-sm"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="input-base text-xs md:text-sm cursor-pointer"
                >
                  <option value="entry">Entry Level (0-2 years)</option>
                  <option value="mid">Mid Level (3-5 years)</option>
                  <option value="senior">Senior Level (5-8 years)</option>
                  <option value="staff">Staff / Principal (8+ years)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-outline-variant/60">
              <button onClick={() => setStep(2)} className="btn-primary">
                <span>Continue to Resume Upload</span>
                <MaterialIcon name="arrow_forward" size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Resume Import */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface">Upload Your Existing Resume</h2>
              <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
                We'll parse your work history, skills, and metrics into structured career evidence.
              </p>
            </div>

            <div
              onClick={handleFileUpload}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                fileUploaded
                  ? "border-tertiary-container bg-tertiary-container/10"
                  : "border-outline-variant/80 hover:border-primary/50 bg-surface-container-low"
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-3">
                <MaterialIcon name={fileUploaded ? "task_alt" : "upload_file"} size={26} />
              </div>
              {uploading ? (
                <p className="font-headline font-semibold text-sm text-primary">Parsing career history with Truth Guard...</p>
              ) : fileUploaded ? (
                <div className="space-y-1">
                  <p className="font-headline font-semibold text-sm text-tertiary-container">Resume parsed successfully!</p>
                  <p className="font-body text-xs text-on-surface-variant">Extracted 4 roles, 18 skills, and 2 degrees.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="font-headline font-semibold text-sm text-on-surface">Click to upload PDF or DOCX</p>
                  <p className="font-body text-xs text-on-surface-variant">Or drag and drop your file here</p>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-outline-variant/60">
              <button onClick={() => setStep(1)} className="btn-secondary text-xs">
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="btn-primary"
              >
                <span>Continue</span>
                <MaterialIcon name="arrow_forward" size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Career Evidence Verification */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface">Verify Extracted Facts</h2>
              <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
                Confirm your past accomplishments. ApplyWise guarantees zero synthetic hallucinations.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {role: "Senior Software Engineer", company: "TechNova Solutions", date: "2021 – Present", verified: true},
                {role: "Full Stack Engineer", company: "CloudScale Systems", date: "2018 – 2021", verified: true},
                {role: "B.S. in Computer Science", company: "University of Washington", date: "2014 – 2018", verified: true},
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/60 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-headline font-semibold text-xs md:text-sm text-on-surface">{item.role}</h4>
                    <p className="font-body text-xs text-on-surface-variant">{item.company} • {item.date}</p>
                  </div>
                  <Badge tone="success" dot>
                    Verified
                  </Badge>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-outline-variant/60">
              <button onClick={() => setStep(2)} className="btn-secondary text-xs">
                Back
              </button>
              <button onClick={() => setStep(4)} className="btn-primary">
                <span>Set Goals</span>
                <MaterialIcon name="arrow_forward" size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Goals Selection */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface">What is your primary goal?</h2>
              <p className="font-body text-xs md:text-sm text-on-surface-variant mt-1">
                We'll customize your dashboard recommendations accordingly.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {id: "job_search", title: "Target & Apply to New Roles", desc: "Tailor resumes, generate application kits, and pass ATS filters.", icon: "target"},
                {id: "interview_prep", title: "Prepare for Upcoming Interviews", desc: "Practice role-specific STAR questions and mock simulations.", icon: "video_chat"},
                {id: "market_value", title: "Analyze Career Health & Compensation", desc: "Benchmark current skills, market value, and plan promotions.", icon: "psychology"},
              ].map((g) => (
                <button
                  key={g.id}
                  onClick={() => setPrimaryGoal(g.id)}
                  className={`w-full p-4 rounded-xl border text-left flex items-start gap-4 transition-all ${
                    primaryGoal === g.id
                      ? "bg-primary-fixed-dim/20 border-primary text-on-surface shadow-xs"
                      : "bg-surface-container-low border-outline-variant/60 hover:bg-surface-container-high"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MaterialIcon name={g.icon} size={20} />
                  </div>
                  <div>
                    <h4 className="font-headline font-semibold text-sm text-on-surface">{g.title}</h4>
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">{g.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-outline-variant/60">
              <button onClick={() => setStep(3)} className="btn-secondary text-xs">
                Back
              </button>
              <button onClick={handleFinish} className="btn-primary py-2.5 px-6">
                <span>Complete Setup & View Analysis →</span>
              </button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
