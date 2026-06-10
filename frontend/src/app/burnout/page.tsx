"use client";

import { useEffect, useState } from "react";
import { api, Employee, BurnoutRisk } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function BurnoutPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [burnoutData, setBurnoutData] = useState<BurnoutRisk | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.getEmployees().then(setEmployees);
  }, []);

  const fetchBurnout = async (id: number) => {
    setLoading(true);
    setSelectedEmp(id);
    setBurnoutData(null);
    setErrorMsg(null);
    try {
      const data = await api.getBurnoutRisk(id);
      setBurnoutData(data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch burnout data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{t("burnout")}</h1>
          <p className="text-gray-400">AI-driven fatigue and workload analysis</p>
        </div>
      </header>

      <AuthErrorBanner message={errorMsg} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Employee List */}
        <div className="glass-morphism rounded-2xl border border-white/5 p-6 h-[600px] overflow-y-auto">
          <h2 className="text-xl font-semibold text-white mb-4">Workforce</h2>
          <div className="space-y-4">
            {employees.map((emp) => (
              <button
                key={emp.id}
                onClick={() => fetchBurnout(emp.id)}
                className={`w-full text-left p-4 rounded-xl transition-all border ${
                  selectedEmp === emp.id
                    ? "bg-blue-600/20 border-blue-500/50"
                    : "bg-white/5 border-transparent hover:border-white/10"
                }`}
              >
                <div className="font-medium text-white">{emp.name}</div>
                <div className="text-xs text-gray-500">{emp.email}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Dashboard */}
        <div className="lg:col-span-2 space-y-8">
          {loading ? (
            <div className="h-full flex items-center justify-center text-gray-500">
              Analyzing fatigue patterns...
            </div>
          ) : burnoutData ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Score Card */}
                <div className="glass-morphism rounded-2xl border border-white/5 p-8 text-center">
                  <div className="text-sm text-gray-400 mb-2 uppercase tracking-wider">Burnout Score</div>
                  <div className={`text-6xl font-bold mb-4 ${
                    burnoutData.burnout_score > 75 ? "text-red-500" : 
                    burnoutData.burnout_score > 50 ? "text-yellow-500" : "text-green-500"
                  }`}>
                    {burnoutData.burnout_score}%
                  </div>
                  <div className={`inline-block px-4 py-1 rounded-full text-xs font-bold uppercase ${
                    burnoutData.status === "Critical" ? "bg-red-500/20 text-red-400" :
                    burnoutData.status === "Warning" ? "bg-yellow-500/20 text-yellow-400" : "bg-green-500/20 text-green-400"
                  }`}>
                    {burnoutData.status}
                  </div>
                </div>

                {/* Metrics */}
                <div className="glass-morphism rounded-2xl border border-white/5 p-8 space-y-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Monthly Hours</span>
                    <span className="text-white font-semibold">{burnoutData.metrics.hours}h</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full transition-all duration-1000" 
                      style={{ width: `${(burnoutData.metrics.hours / 220) * 100}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Reported Stress</span>
                    <span className="text-white font-semibold">{burnoutData.metrics.stress}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-purple-500 h-full transition-all duration-1000" 
                      style={{ width: `${burnoutData.metrics.stress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="glass-morphism rounded-2xl border border-white/10 p-8 bg-gradient-to-br from-white/[0.02] to-transparent">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="text-blue-400">⚡</span> AI Recommendation
                </h3>
                <p className="text-gray-300 text-lg leading-relaxed">
                  {burnoutData.recommendation}
                </p>
                <div className="mt-6 flex gap-4">
                  <button className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all text-sm font-semibold">
                    Schedule 1-on-1
                  </button>
                  <button className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-all text-sm font-semibold">
                    Adjust Workload
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 glass-morphism rounded-2xl border border-white/5 p-12 text-center">
              <div className="text-4xl mb-4 opacity-20">🔥</div>
              <p>Select an employee to analyze their burnout risk and mental well-being status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
