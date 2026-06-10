"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, Employee, BurnoutRisk, SalaryInsights, LearningPath, MentorMatch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [burnout, setBurnout] = useState<BurnoutRisk | null>(null);
  const [salary, setSalary] = useState<SalaryInsights | null>(null);
  const [learning, setLearning] = useState<LearningPath | null>(null);
  const [mentors, setMentors] = useState<MentorMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    const empId = parseInt(id as string);
    setLoading(true);
    setErrorMsg(null);
    try {
      // First try to get the employee (essential)
      const emp = await api.getEmployee(empId);
      setEmployee(emp);

      // Then try to get AI insights in parallel
      const [burn, sal, learn, ment] = await Promise.all([
        api.getBurnoutRisk(empId).catch((err) => { 
          if (err.message.toLowerCase().includes("authenticated") || err.message.toLowerCase().includes("token")) throw err;
          return null; 
        }),
        api.getSalaryInsights(empId).catch((err) => {
          if (err.message.toLowerCase().includes("authenticated") || err.message.toLowerCase().includes("token")) throw err;
          return null;
        }),
        api.getLearningPath(empId).catch((err) => {
          if (err.message.toLowerCase().includes("authenticated") || err.message.toLowerCase().includes("token")) throw err;
          return null;
        }),
        api.getMentorMatches(empId).catch((err) => {
          if (err.message.toLowerCase().includes("authenticated") || err.message.toLowerCase().includes("token")) throw err;
          return null;
        }),
      ]);

      setBurnout(burn);
      setSalary(sal);
      setLearning(learn);
      setMentors(ment);
    } catch (err: unknown) {
      console.error("Failed to fetch employee data", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to load profile data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-400">
        <div className="spinner mb-4" />
        <p className="italic animate-pulse">Synthesizing profile data...</p>
      </div>
    );
  }

  if (!employee && !errorMsg) return null;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <AuthErrorBanner message={errorMsg} />
      
      {!employee && errorMsg && !errorMsg.toLowerCase().includes("authenticated") && (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-white mb-2">Profile Not Found</h2>
          <p className="text-gray-400 mb-6">We couldn&apos;t locate the employee profile you&apos;re looking for.</p>
          <button onClick={() => router.push("/employees")} className="btn btn-primary">Back to Directory</button>
        </div>
      )}

      {employee && (
        <>
      {/* Premium Header */}
      <header className="flex flex-col md:flex-row justify-between items-center md:items-start gap-6 bg-white/[0.03] p-8 rounded-3xl border border-white/10 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row gap-6 items-center text-center md:text-left">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-2xl shadow-blue-500/20 ring-4 ring-white/10">
            {employee.name[0]}
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-2">
              {employee.name}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center text-gray-400 font-medium">
              <span className="bg-white/5 px-3 py-1 rounded-full border border-white/5 text-xs">ID #{employee.id}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
              <span>{employee.email}</span>
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                employee.is_absent ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${employee.is_absent ? "bg-red-500" : "bg-emerald-500"}`} />
                {employee.is_absent ? "Absent" : "Present"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => router.back()} 
             className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-sm font-bold border border-white/10 transition-all active:scale-95 flex items-center gap-2"
           >
             ← Back
           </button>
           <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-sm font-bold shadow-xl shadow-indigo-900/40 transition-all active:scale-95 flex items-center gap-2">
             Action Plan
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Retention & Performance - The "Smart" Insight */}
        <div className="card-gradient rounded-3xl border border-white/10 p-8 space-y-6 flex flex-col justify-between">
           <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-1">{t("performance_metrics")}</h3>
                <div className="text-4xl font-extra-bold text-white mb-2">{employee.performance_score}<span className="text-xl text-gray-500 font-medium">/100</span></div>
              </div>
              <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                🚀
              </div>
           </div>
           
           <div className="space-y-4 bg-black/20 p-5 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400 font-medium">{t("promotion_chance")}</span>
                <span className="text-emerald-400 font-bold">{employee.promotion_chance}%</span>
              </div>
              <div className="relative w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="absolute top-0 left-0 h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${employee.promotion_chance}%` }} />
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400 font-medium">{t("retention_risk")}</span>
                <span className={`font-bold ${employee.risk_of_leaving > 70 ? "text-red-400" : "text-gray-400"}`}>
                  {employee.risk_of_leaving}%
                </span>
              </div>
              <div className="relative w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${employee.risk_of_leaving > 70 ? "bg-red-500" : "bg-gray-500"}`} style={{ width: `${employee.risk_of_leaving}%` }} />
              </div>
           </div>
        </div>

        {/* Burnout & Stress Card */}
        <div className="glass-card rounded-3xl border border-white/10 p-8 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black text-orange-400 uppercase tracking-widest">{t("burnout")}</h3>
            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
              burnout?.status === "Critical" ? "bg-red-500/20 text-red-400 border border-red-500/30 shadow-lg shadow-red-900/20" :
              burnout?.status === "Warning" ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
            }`}>
              {burnout?.status || "Analyzing"}
            </span>
          </div>
          <div className="text-5xl font-extrabold text-white tracking-tighter">
            {burnout?.burnout_score || "0.0"}%
          </div>
          <div className="space-y-5">
             <div>
               <div className="flex justify-between text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                 <span>{t("stress_level")}</span>
                 <span className="text-gray-300">{burnout?.metrics?.stress}%</span>
               </div>
               <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                 <div className="bg-gradient-to-r from-orange-400 to-red-500 h-full transition-all duration-1000" style={{ width: `${burnout?.metrics?.stress || 0}%` }} />
               </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                   <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Weekly Hrs</div>
                   <div className="text-xl font-bold text-white">{burnout?.metrics?.hours || 0}h</div>
                </div>
                <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                   <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Queue</div>
                   <div className="text-xl font-bold text-white">{burnout?.metrics?.pending_tasks || 0} tasks</div>
                </div>
             </div>
          </div>
        </div>

        {/* Salary Alignment Card */}
        <div className="glass-card rounded-3xl border border-white/10 p-8 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest">{t("salary")}</h3>
            <div className="p-2 bg-emerald-500/10 rounded-xl">💰</div>
          </div>
          <div className="text-4xl font-extrabold text-white tracking-tight">
            ${salary?.current_salary?.toLocaleString() || "0"}
          </div>
          <div className="space-y-4">
             <div className="p-5 bg-black/20 rounded-2xl border border-white/5 flex items-center justify-between">
                <div>
                   <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">{t("market_alignment")}</div>
                   <div className="text-lg font-bold text-white">${salary?.market_avg?.toLocaleString() || "0"} <span className="text-[10px] text-gray-500 underline font-medium cursor-help">avg</span></div>
                </div>
                <div className={`text-xs p-2 rounded-lg font-black ${salary?.market_ratio && salary.market_ratio >= 1 ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"}`}>
                   {(salary?.market_ratio || 1) * 100}%
                </div>
             </div>
             {salary?.suggested_bonus ? (
               <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-center gap-4">
                  <div className="text-xl">✨</div>
                  <div>
                    <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{t("suggested_bonus")}</div>
                    <div className="font-bold text-white text-lg">+${salary.suggested_bonus.toLocaleString()}</div>
                  </div>
               </div>
             ) : (
                <div className="text-center p-4 text-gray-500 text-xs italic">Market aligned. Maintain status quo.</div>
             )}
          </div>
        </div>

        {/* Learning Path - Large Section */}
        <div className="lg:col-span-2 glass-morphism rounded-3xl border border-white/10 p-8 space-y-8 bg-gradient-to-br from-blue-600/[0.05] to-indigo-600/[0.05]">
          <div className="flex justify-between items-center">
            <div>
               <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-2">{t("learning")}</h3>
               <p className="text-gray-400 text-sm max-w-md">{learning?.summary || "Personalized growth roadmap based on skill gaps."}</p>
            </div>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-900/40">
              View Log
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {learning?.learning_path?.map((item, idx) => (
               <div key={idx} className="bg-white/[0.03] border border-white/5 p-6 rounded-3xl hover:border-blue-500/40 hover:bg-white/[0.05] transition-all group flex flex-col justify-between min-h-[160px]">
                  <div>
                    <div className="text-blue-400 font-black text-sm uppercase tracking-wider mb-2">{item.skill}</div>
                    <div className="text-[10px] text-gray-500 font-medium leading-relaxed mb-4 group-hover:text-gray-400 line-clamp-2">{item.courses[0]}</div>
                  </div>
                  <button className="w-full py-2.5 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                    Start Learning
                  </button>
               </div>
             ))}
             {(!learning?.learning_path || learning.learning_path.length === 0) && (
                <div className="col-span-3 text-center py-12 text-gray-500 italic">No current skills gaps identified.</div>
             )}
          </div>
        </div>

        {/* Mentorship Matches Card */}
        <div className="glass-card rounded-3xl border border-white/10 p-8 space-y-6">
          <h3 className="text-xs font-black text-purple-400 uppercase tracking-widest">{t("mentors")}</h3>
          <div className="space-y-4">
            {mentors?.matches?.slice(0, 3).map((match, idx) => (
              <div key={idx} className="flex items-center gap-4 bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all cursor-pointer group">
                 <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400 font-bold text-lg">
                   {match.mentor_name[0]}
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate group-hover:text-purple-400 transition-colors">{match.mentor_name}</div>
                    <div className="text-[10px] text-gray-500 flex items-center gap-1">
                      <span className="text-emerald-400 font-bold">{match.compatibility_score}</span> {t("compatibility")}
                    </div>
                 </div>
                 <button className="opacity-0 group-hover:opacity-100 p-2 text-purple-400 hover:scale-110 transition-all">
                    ➕
                 </button>
              </div>
            ))}
            {(!mentors?.matches || mentors.matches.length === 0) && (
              <div className="py-8 text-center text-gray-500 text-sm italic">No potential mentors identified in proximity.</div>
            )}
          </div>
          <button className="w-full text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white py-3 bg-white/5 rounded-2xl border border-white/5 transition-all">
            Unlock Full Mentor Network
          </button>
        </div>
      </div>
    </>
  )}
</div>
);
}
