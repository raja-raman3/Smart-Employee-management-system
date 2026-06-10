"use client";

import { useEffect, useState } from "react";
import { api, Employee, LearningPath } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function LearningPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [learningData, setLearningData] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.getEmployees().then(setEmployees);
  }, []);

  const fetchLearning = async (id: number) => {
    setLoading(true);
    setSelectedEmp(id);
    setLearningData(null);
    setErrorMsg(null);
    try {
      const data = await api.getLearningPath(id);
      setLearningData(data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch learning path");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">{t("learning")}</h1>
        <p className="text-gray-400">Personalized growth and skill acquisition map</p>
      </header>

      <AuthErrorBanner message={errorMsg} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Employee Selection */}
        <div className="lg:col-span-3 space-y-4">
          <div className="glass-morphism rounded-2xl border border-white/5 p-6 h-[600px] overflow-y-auto">
             {employees.map((emp) => (
              <button
                key={emp.id}
                onClick={() => fetchLearning(emp.id)}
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
        </div>

        {/* Right: Path View */}
        <div className="lg:col-span-9">
           {loading ? (
            <div className="h-full flex items-center justify-center text-gray-500 italic">
              Mapping skill trajectories...
            </div>
          ) : learningData ? (
            <div className="space-y-8">
              {/* Summary Header */}
              <div className="glass-morphism rounded-3xl border border-white/10 p-10 bg-gradient-to-tr from-blue-600/10 via-transparent to-purple-600/10">
                <h2 className="text-4xl font-bold text-white mb-4">Growth Path for {learningData.employee_name}</h2>
                <p className="text-gray-400 text-lg max-w-2xl">{learningData.summary}</p>
              </div>

              {/* Path Cards */}
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                {learningData.learning_path.map((item, idx) => (
                  <div key={idx} className="glass-morphism rounded-2xl border border-white/5 p-8 hover:border-blue-500/30 transition-all group">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-6 items-center">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-xl group-hover:scale-110 transition-all">
                          {idx + 1}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white mb-2">{item.skill} Proficiency</h3>
                          <div className="flex gap-2">
                             {item.courses.map((course: string, cIdx: number) => (
                               <span key={cIdx} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400">
                                 {course}
                               </span>
                             ))}
                          </div>
                        </div>
                      </div>
                      <button className="px-6 py-2 bg-blue-600 border border-blue-500 text-white rounded-xl text-sm font-bold opacity-0 group-hover:opacity-100 transition-all">
                        Enroll
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Empty state if no path */}
              {learningData.learning_path.length === 0 && (
                <div className="glass-morphism rounded-2xl border border-white/5 p-12 text-center">
                  <p className="text-gray-400">This employee is currently up-to-date with all recommended skills for their role.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center glass-morphism rounded-2xl border border-white/5 p-20 text-center text-gray-500">
              <div className="text-6xl mb-8 grayscale opacity-30">🚀</div>
              <h3 className="text-xl font-semibold mb-2">Build a Future-Ready Team</h3>
              <p className="max-w-md">Select an individual to view AI-generated learning paths based on their current skill set and organizational targets.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
