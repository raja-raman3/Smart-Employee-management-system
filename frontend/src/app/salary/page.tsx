"use client";

import { useEffect, useState } from "react";
import { api, Employee, SalaryInsights } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function SalaryPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [salaryData, setSalaryData] = useState<SalaryInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.getEmployees().then(setEmployees);
  }, []);

  const fetchSalary = async (id: number) => {
    setLoading(true);
    setSelectedEmp(id);
    setSalaryData(null);
    setErrorMsg(null);
    try {
      const data = await api.getSalaryInsights(id);
      setSalaryData(data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to fetch salary data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">{t("salary")}</h1>
        <p className="text-gray-400">Market alignment and performance-based compensation analysis</p>
      </header>

      <AuthErrorBanner message={errorMsg} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Selection */}
        <div className="lg:col-span-1 glass-morphism rounded-2xl border border-white/5 p-6 space-y-4 max-h-[700px] overflow-y-auto">
          {employees.map((emp) => (
            <button
              key={emp.id}
              onClick={() => fetchSalary(emp.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedEmp === emp.id
                  ? "bg-purple-600/20 border-purple-500/50"
                  : "bg-white/5 border-transparent hover:border-white/10"
              }`}
            >
              <div className="font-semibold text-white">{emp.name}</div>
              <div className="text-xs text-gray-500">{emp.email}</div>
            </button>
          ))}
        </div>

        {/* Dashboard */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="h-64 flex items-center justify-center text-gray-500">
              Calculating market benchmarks...
            </div>
          ) : salaryData ? (
            <div className="space-y-8">
              {/* Top Row: Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-morphism rounded-2xl border border-white/5 p-6 bg-gradient-to-br from-blue-500/10 to-transparent">
                  <div className="text-sm text-gray-400 mb-1 uppercase tracking-wider">Current Salary</div>
                  <div className="text-2xl font-bold text-white">${salaryData.current_salary.toLocaleString()}</div>
                </div>
                <div className="glass-morphism rounded-2xl border border-white/5 p-6 bg-gradient-to-br from-purple-500/10 to-transparent">
                  <div className="text-sm text-gray-400 mb-1 uppercase tracking-wider">Market Average</div>
                  <div className="text-2xl font-bold text-white">${salaryData.market_avg.toLocaleString()}</div>
                </div>
                <div className="glass-morphism rounded-2xl border border-white/5 p-6 bg-gradient-to-br from-green-500/10 to-transparent">
                  <div className="text-sm text-gray-400 mb-1 uppercase tracking-wider">Suggested Bonus</div>
                  <div className="text-2xl font-bold text-green-400">+${salaryData.suggested_bonus.toLocaleString()}</div>
                </div>
              </div>

              {/* Progress: Market Alignment */}
              <div className="glass-morphism rounded-2xl border border-white/5 p-8">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Market Ratio</h3>
                    <p className="text-sm text-gray-500">Benchmark comparison</p>
                  </div>
                  <div className={`text-2xl font-bold ${salaryData.market_ratio >= 1 ? "text-green-400" : "text-yellow-400"}`}>
                    {Math.round(salaryData.market_ratio * 100)}%
                  </div>
                </div>
                <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${salaryData.market_ratio >= 1 ? "bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "bg-yellow-500"}`}
                    style={{ width: `${Math.min(salaryData.market_ratio * 100, 100)}%` }}
                  />
                </div>
                <div className="mt-4 flex justify-between text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                  <span>Below Market</span>
                  <span>Market Avg</span>
                  <span>Above Market</span>
                </div>
              </div>

              {/* Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-morphism rounded-2xl border border-white/10 p-8 space-y-4">
                  <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-widest text-xs">
                    <span>◈</span> AI Analysis
                  </div>
                  <p className="text-gray-300 text-lg">
                    {salaryData.recommendation}
                  </p>
                  {salaryData.is_underpaid && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
                      Warning: Highly skilled employee with compensation below critical threshold.
                    </div>
                  )}
                </div>

                <div className="glass-morphism rounded-2xl border border-white/10 p-8 flex flex-col justify-center">
                  <h4 className="text-white font-semibold mb-4 text-center">Take Action</h4>
                  <div className="space-y-4">
                    <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 font-bold text-sm rounded-xl hover:scale-[1.02] transition-all">
                      Review Promotion
                    </button>
                    <button className="w-full py-3 bg-white/5 border border-white/10 font-bold text-sm rounded-xl hover:bg-white/10 transition-all text-white">
                      Discuss Compensation
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-gray-500 glass-morphism rounded-2xl border border-white/5 p-12 text-center">
              <div className="text-5xl mb-6 opacity-20">💰</div>
              <p className="text-lg">Select an employee from the roster to analyze their compensation vs. local market benchmarks and performance scores.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
