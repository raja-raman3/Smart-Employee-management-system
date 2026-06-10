"use client";

import { useEffect, useState } from "react";
import { api, Employee, MentorMatch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function MentorsPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [mentorData, setMentorData] = useState<MentorMatch | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.getEmployees().then(setEmployees);
  }, []);

  const fetchMentors = async (id: number) => {
    setLoading(true);
    setSelectedEmp(id);
    setMentorData(null);
    setErrorMsg(null);
    try {
      const data = await api.getMentorMatches(id);
      setMentorData(data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch mentor matches");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in zoom-in-95 duration-500">
       <header>
        <h1 className="text-3xl font-bold text-white mb-2">{t("mentors")}</h1>
        <p className="text-gray-400">AI-powered mentorship discovery based on skill synergy</p>
      </header>

      <AuthErrorBanner message={errorMsg} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Selection List */}
        <div className="lg:col-span-1 glass-morphism rounded-2xl border border-white/5 p-6 h-[700px] overflow-y-auto">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Mentees</h3>
           {employees.map((emp) => (
            <button
              key={emp.id}
              onClick={() => fetchMentors(emp.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all mb-3 ${
                selectedEmp === emp.id
                  ? "bg-blue-600/20 border-blue-500/50"
                  : "bg-white/5 border-transparent hover:border-white/10"
              }`}
            >
              <div className="font-semibold text-white truncate">{emp.name}</div>
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{emp.email.split('@')[0]}</div>
            </button>
          ))}
        </div>

        {/* Matches View */}
        <div className="lg:col-span-3">
           {loading ? (
            <div className="h-full flex items-center justify-center text-gray-500 italic">
              Calculating compatibility scores...
            </div>
          ) : mentorData ? (
            <div className="space-y-8">
              <div className="glass-morphism rounded-3xl border border-white/5 p-8 bg-gradient-to-br from-indigo-500/10 to-transparent">
                <h2 className="text-2xl font-bold text-white mb-2">Mentor Matches for {mentorData.mentee_name}</h2>
                <p className="text-gray-400">AI has identified {mentorData.matches.length} suitable guides for career development.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {mentorData.matches.map((match, idx) => (
                   <div key={idx} className="glass-morphism rounded-2xl border border-white/10 p-8 hover:border-blue-500/30 transition-all group relative overflow-hidden">
                     {/* Match Score Badge */}
                     <div className="absolute top-4 right-4 bg-blue-600/20 text-blue-400 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/20">
                       {match.compatibility_score} PTS
                     </div>

                     <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                          {match.mentor_name[0]}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{match.mentor_name}</h3>
                          <div className="text-xs text-gray-500">Expert Mentor</div>
                        </div>
                     </div>

                     <div className="space-y-4">
                        <div>
                           <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">Skills to Transfer</div>
                           <div className="flex flex-wrap gap-2">
                             {match.skills_to_learn.map((skill: string, sIdx: number) => (
                               <span key={sIdx} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-[11px] text-blue-300 font-semibold">
                                 {skill}
                               </span>
                             ))}
                           </div>
                        </div>
                        <div>
                           <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">Common Ground</div>
                           <div className="flex flex-wrap gap-2">
                             {match.common_ground.map((skill: string, sIdx: number) => (
                               <span key={sIdx} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[11px] text-gray-400 font-semibold">
                                 {skill}
                               </span>
                             ))}
                           </div>
                        </div>
                     </div>

                     <button className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-bold transition-all group-hover:border-blue-500/50">
                       Request Setup
                     </button>
                   </div>
                 ))}
                 
                 {mentorData.matches.length === 0 && (
                   <div className="col-span-2 glass-morphism rounded-2xl border border-white/5 p-12 text-center text-gray-500">
                     No highly compatible mentors found in the current pool.
                   </div>
                 )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center glass-morphism rounded-2xl border border-white/5 p-20 text-center text-gray-500">
              <div className="text-6xl mb-8 opacity-20">🤝</div>
              <h3 className="text-xl font-semibold mb-2">Connect Top Talent</h3>
              <p className="max-w-md">Select an employee to find the most compatible internal mentors based on their growth areas and shared expertise.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
