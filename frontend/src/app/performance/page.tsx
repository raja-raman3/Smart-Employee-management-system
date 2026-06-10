"use client";

import { useState, useEffect } from 'react';
import { api, PerformanceData, CompanyReport } from '@/lib/api';
import AuthErrorBanner from '@/components/AuthErrorBanner';
import { 
  BrainCircuit, TrendingUp, AlertTriangle, Star, 
  Search, RefreshCcw, Activity, ShieldCheck, User, Users, Zap
} from "lucide-react";

export default function PerformancePage() {
  const [employees, setEmployees] = useState<{id: number, name: string, department_id: number}[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [perfData, setPerfData] = useState<PerformanceData | null>(null);
  const [report, setReport] = useState<CompanyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [empData, reportData] = await Promise.all([
        api.getEmployees(),
        api.getCompanyReport()
      ]);
      setEmployees(empData);
      setReport(reportData);
    } catch (error: unknown) {
      console.error('Error fetching data:', error);
      setErrorMsg(error instanceof Error ? error.message : 'Error fetching performance data');
    } finally {
      setLoading(false);
    }
  };

  const predictPerformance = async (empId: number) => {
    setPredicting(true);
    setSelectedEmp(empId);
    setPerfData(null);
    setErrorMsg(null);
    try {
      const data = await api.getPerformancePrediction(empId);
      setPerfData(data);
    } catch (error: unknown) {
      console.error('Error predicting performance:', error);
      setErrorMsg(error instanceof Error ? error.message : 'Error predicting performance');
    } finally {
      setPredicting(false);
    }
  };

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="management-bg min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-500 uppercase tracking-[4px] animate-pulse">Initializing Neural Core</span>
        </div>
    </div>
  );

  return (
    <div className="management-bg min-h-screen">
        <div className="page-header">
           <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
                    <BrainCircuit size={28} />
                </div>
                <div>
                    <h1 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: '-0.5px' }}>
                        Performance Intelligence <span style={{ fontWeight: 500, color: "#5d5e7a", fontSize: "14px", marginLeft: "10px" }}>AI Predictive Analytics</span>
                    </h1>
                    <p style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
                        Engine Status: Operational // Processing Neural Models
                    </p>
                </div>
            </div>
        </div>

        <AuthErrorBanner message={errorMsg} />

        <div className="content-wrapper">
            {/* Company Health Report */}
            {report && (
              <div className="glass-card p-10 mb-12 border-indigo-500/10 bg-indigo-500/[0.02]">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-sm font-black text-white uppercase tracking-[4px] flex items-center gap-3">
                        <Activity size={18} className="text-indigo-400" />
                        Institutional Health Diagnostics
                    </h2>
                    <div className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-full border border-emerald-500/20 animate-pulse">
                        LIVE REPORT
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8">
                        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 text-sm leading-relaxed text-slate-300 italic font-medium relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/50" />
                            "{report.summary}"
                        </div>
                    </div>
                    <div className="lg:col-span-4 grid grid-cols-2 gap-4">
                        <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col items-center justify-center text-center">
                            <Star className="text-emerald-400 mb-2" size={20} />
                            <div className="text-2xl font-black text-white">{report.top_performers}</div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Elite units</div>
                        </div>
                        <div className="p-6 rounded-2xl bg-red-500/5 border border-red-500/10 flex flex-col items-center justify-center text-center text-red-100">
                            <AlertTriangle className="text-red-400 mb-2" size={20} />
                            <div className="text-2xl font-black text-white">{report.high_risk_count}</div>
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Attrition Risk</div>
                        </div>
                    </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              
              {/* Intelligence Directory */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="glass-card p-8 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Personnel Registry</h3>
                        <Users size={14} className="text-slate-500" />
                    </div>
                    
                    <div className="relative mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input 
                            className="search-input w-full pl-10 h-10 text-xs"
                            placeholder="Filter candidates..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                      {filteredEmployees.map(emp => (
                        <button 
                          key={emp.id} 
                          onClick={() => predictPerformance(emp.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left group ${selectedEmp === emp.id ? 'bg-indigo-600/10 border-indigo-500/30' : 'border-transparent hover:bg-white/5'}`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${selectedEmp === emp.id ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-500 group-hover:bg-white/10'}`}>
                            {emp.name[0]}
                          </div>
                          <div className="flex-1 truncate">
                              <div className={`text-xs font-black uppercase tracking-tight truncate ${selectedEmp === emp.id ? 'text-indigo-400' : 'text-slate-300'}`}>{emp.name}</div>
                              <div className="text-[9px] text-slate-500 font-bold mt-0.5">ID: {emp.id} // DEPT: {emp.department_id}</div>
                          </div>
                          {selectedEmp === emp.id && <RefreshCcw size={12} className="text-indigo-500 animate-spin" />}
                        </button>
                      ))}
                    </div>
                </div>
              </div>

              {/* Data Visualization & Predictions */}
              <div className="lg:col-span-8">
                {!selectedEmp && !errorMsg ? (
                    <div className="glass-card h-full flex flex-col items-center justify-center text-center p-20 border-dashed border-white/5 management-bg">
                       <div className="w-24 h-24 rounded-full bg-white/2 flex items-center justify-center mb-8">
                          <BrainCircuit size={48} className="opacity-20 text-indigo-400" />
                       </div>
                       <h3 className="text-2xl font-black mb-3 text-white uppercase tracking-tighter">Neural Engine Standby</h3>
                       <p className="max-w-xs mx-auto text-sm font-medium leading-relaxed text-slate-500">
                          Select a personnel record to initiate comprehensive neural analysis and predictive performance modeling.
                       </p>
                    </div>
                ) : predicting ? (
                   <div className="glass-card h-full flex flex-col items-center justify-center p-40">
                      <div className="relative">
                          <div className="w-16 h-16 border-4 border-indigo-600/10 border-t-indigo-600 rounded-full animate-spin" />
                          <div className="absolute inset-0 flex items-center justify-center">
                              <Activity size={24} className="text-indigo-400 animate-pulse" />
                          </div>
                      </div>
                      <p className="text-xs font-black text-indigo-400 uppercase tracking-[4px] mt-8 animate-pulse">Running Neural Simulation...</p>
                   </div>
                ) : perfData ? (
                   <div className="glass-card h-full animate-in fade-in slide-in-from-bottom-6 duration-700 p-10">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-12">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-3xl bg-indigo-600/10 flex items-center justify-center text-3xl font-black border border-indigo-500/20 text-indigo-400 shadow-lg shadow-indigo-500/5">
                                {perfData.name[0]}
                            </div>
                            <div>
                              <h2 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">{perfData.name}</h2>
                              <div className="flex flex-wrap gap-2">
                                 <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-full border ${perfData.predicted_status === 'High Performer' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : perfData.predicted_status === 'Steady' ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' : 'bg-orange-500/10 border-orange-500/20 text-orange-500'}`}>
                                    Status: {perfData.predicted_status}
                                 </span>
                                 {perfData.risk_of_leaving > 70 && <span className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-black uppercase tracking-widest rounded-full">High Flight Risk</span>}
                                 {perfData.promotion_chance > 70 && <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 text-[9px] font-black uppercase tracking-widest rounded-full">Promotion Candidate</span>}
                              </div>
                            </div>
                        </div>
                        
                        <div className="w-full md:w-auto p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col items-center">
                           <div className="text-4xl font-black text-indigo-500">{perfData.performance_score}<span className="text-xs text-slate-500 font-bold ml-1">/ 100</span></div>
                           <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Aggregated Score</div>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-10">
                         {/* Metrics Grid */}
                         <div className="space-y-8">
                             <div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                                   <span>Promotion Index</span>
                                   <span className="text-emerald-400">{perfData.promotion_chance}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000" style={{ width: `${perfData.promotion_chance}%` }}></div>
                                </div>
                             </div>
                             
                             <div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                                   <span>Attrition Probability</span>
                                   <span className="text-red-400">{perfData.risk_of_leaving}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] transition-all duration-1000" style={{ width: `${perfData.risk_of_leaving}%` }}></div>
                                </div>
                             </div>
                             
                             <div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                                   <span>Psychological Stress</span>
                                   <span className="text-orange-400">{perfData.stress_level}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all duration-1000" style={{ width: `${perfData.stress_level}%` }}></div>
                                </div>
                             </div>
                             
                             <div>
                                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                                   <span>Operational Satisfaction</span>
                                   <span className="text-indigo-400">{perfData.job_satisfaction}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                   <div className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-1000" style={{ width: `${perfData.job_satisfaction}%` }}></div>
                                </div>
                             </div>
                         </div>

                         {/* AI Recommendation */}
                         <div className="flex flex-col">
                            <div className="p-8 rounded-[32px] border border-indigo-500/20 bg-indigo-500/5 flex-1 relative overflow-hidden flex flex-col">
                               <div className="absolute -right-4 -top-4 text-indigo-500/10">
                                   <BrainCircuit size={120} />
                               </div>
                               <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[3px] mb-6 flex items-center gap-2">
                                 <ShieldCheck size={14} />
                                 AI Strategic Guidance
                               </h4>
                               <p className="text-sm leading-relaxed text-indigo-100 font-medium relative z-10 flex-1 italic">
                                 "{perfData.recommendation}"
                               </p>
                               <div className="mt-8 pt-6 border-t border-indigo-500/10 flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                      <Zap size={16} />
                                  </div>
                                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Recommendation Verified by Neural Core</span>
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                ) : null}
              </div>
            </div>
        </div>
    </div>
  );
}
