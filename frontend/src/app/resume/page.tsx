'use client';

import { useState, useEffect } from 'react';
import { api, ResumeAnalysis } from '@/lib/api';
import AuthErrorBanner from '@/components/AuthErrorBanner';

export default function ResumePage() {
  const [employees, setEmployees] = useState<{id: number, name: string}[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.getEmployees();
      setEmployees(data);
    } catch (error: unknown) {
      console.error('Error fetching employees:', error);
      setErrorMsg(error instanceof Error ? error.message : 'Error fetching employees');
    } finally {
      setLoading(false);
    }
  };

  const analyzeResume = async (empId: number) => {
    setAnalyzing(true);
    setSelectedEmp(empId);
    setAnalysis(null);
    setErrorMsg(null);
    try {
      const data = await api.analyzeResume(empId);
      setAnalysis(data);
    } catch (error: unknown) {
      console.error('Error analyzing resume:', error);
      setErrorMsg(error instanceof Error ? error.message : 'Error analyzing resume');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="app-shell justify-center items-center"><div className="spinner"></div></div>;

  return (
    <div>
        <div className="page-header">
          <h1 className="page-title">Smart Resume & Skill Analyzer</h1>
          <p className="page-subtitle">AI-powered skill extraction and training recommendations from employee resumes</p>
        </div>

        <AuthErrorBanner message={errorMsg} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* List */}
          <div className="card lg:col-span-1">
            <h2 className="card-title">Employee Registry</h2>
            <div className="mt-4 max-h-[600px] overflow-y-auto pr-2 space-y-2">
              {employees.map(emp => (
                <div 
                  key={emp.id} 
                  onClick={() => analyzeResume(emp.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedEmp === emp.id ? 'bg-accent-glow border-accent text-white' : 'border-transparent hover:bg-[rgba(255,255,255,0.05)]'}`}
                >
                  <div className="font-medium text-sm">{emp.name}</div>
                  <div className="text-xs text-secondary mt-1">Scan Resume #{emp.id}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Analysis Result */}
          <div className="lg:col-span-2">
            {!selectedEmp && !errorMsg ? (
              <div className="card h-full flex flex-col items-center justify-center text-center p-12">
                <div className="text-5xl opacity-40 mb-4">📄</div>
                <h3 className="text-lg font-medium mb-2">Resume Intelligence</h3>
                <p className="text-secondary text-sm">Select an employee to run the AI skill extractor on their resume database entry.</p>
              </div>
            ) : analyzing ? (
              <div className="card h-full flex flex-col items-center justify-center">
                <div className="spinner mb-4 w-8 h-8 border-[3px]"></div>
                <p className="text-accent animate-pulse">Scanning Document & Mapping Skills...</p>
              </div>
            ) : analysis ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                
                {/* Insights Box */}
                <div className="card border-l-4 border-l-accent bg-accent-glow">
                  <h3 className="text-xs font-bold text-accent uppercase tracking-widest mb-3">AI Analysis Insights</h3>
                  <p className="text-sm leading-relaxed">{analysis.ai_insights}</p>
                </div>

                {/* Main Analysis Card */}
                <div className="card relative overflow-hidden">
                   {analysis.is_missing_resume && (
                     <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-8 text-center">
                        <div className="text-4xl mb-4">⚠️</div>
                        <h4 className="text-xl font-bold text-white mb-2">Resume Data Missing</h4>
                        <p className="text-gray-300 text-sm max-w-xs mb-6">
                          We couldn&apos;t find a resume for {analysis.employee_name}. AI skill extraction requires a source document or text.
                        </p>
                        <button className="btn btn-primary bg-orange-600 border-orange-500 hover:bg-orange-500">
                          Add Resume Text
                        </button>
                     </div>
                   )}
                   <h2 className="text-xl font-bold mb-6">Resume Profile: {analysis.employee_name}</h2>
                   
                   <div className="section">
                      <h3 className="card-title">Resume Snippet</h3>
                      <div className="p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-border italic text-sm text-secondary">
                        &quot;{analysis.resume_snippet}&quot;
                      </div>
                   </div>

                   <div className="grid-2 mt-8">
                      {/* Current Skills */}
                      <div>
                         <h3 className="card-title">Database Skills</h3>
                         <div className="flex flex-wrap gap-2 mt-3">
                            {analysis.current_skills.map(s => (
                               <span key={s} className="badge badge-assigned">{s}</span>
                            ))}
                         </div>
                      </div>

                      {/* Extracted Skills */}
                      <div>
                         <h3 className="card-title">Extracted from Resume</h3>
                         <div className="flex flex-wrap gap-2 mt-3">
                            {analysis.extracted_skills.map(s => (
                               <span key={s} className={`badge ${analysis.current_skills.includes(s) ? 'badge-present' : 'badge-in-progress'}`}>
                                 {s} {analysis.current_skills.includes(s) ? '✓' : ' (New)'}
                               </span>
                            ))}
                         </div>
                      </div>
                   </div>

                   {/* Recommendations */}
                   {analysis.missing_recommended_skills.length > 0 && (
                     <div className="mt-8 pt-8 border-t border-border">
                        <h3 className="card-title text-warning">Skill Gaps & Training Opportunities</h3>
                        <p className="text-xs text-secondary mb-4">The following skills are recommended for their department but were not found in their record or resume.</p>
                        <div className="flex flex-wrap gap-2">
                           {analysis.missing_recommended_skills.map(s => (
                              <span key={s} className="badge badge-pending">Suggest: {s}</span>
                           ))}
                        </div>
                     </div>
                   )}
                </div>

              </div>
            ) : null}
          </div>

        </div>
    </div>
  );
}
