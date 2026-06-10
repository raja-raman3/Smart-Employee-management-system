"use client";

import { useEffect, useState } from "react";
import { api, Employee, Feedback } from "@/lib/api";
import { MessageSquare, Send, CheckCircle2, History, ListFilter, Users, Info, ArrowUpRight } from "lucide-react";
import AuthErrorBanner from "@/components/AuthErrorBanner";

const CATEGORIES = ["General", "Culture", "Management", "Facilities", "Technical", "Salary"];

export default function FeedbackPage() {
  const [me, setMe] = useState<Employee | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profile, allFeedbacks, allEmps] = await Promise.all([
        api.getProfile(),
        api.getFeedbacks(),
        api.getEmployees()
      ]);
      setMe(profile);
      setFeedbacks(allFeedbacks);
      setEmployees(allEmps);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.submitFeedback(content, category);
      setSuccessMsg("Feedback transmitted successfully. Thank you for your contribution.");
      setContent("");
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isHr = me?.is_hr || me?.email === "admin@smarthr.io";

  return (
    <div className="management-bg min-h-screen pb-20">
      <div className="page-header">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-lg shadow-purple-500/5">
            <MessageSquare size={24} />
          </div>
          <div>
            <h1 className="page-title text-white">Feedback Corner</h1>
            <p className="page-subtitle">A transparent channel for dialogue, culture, and progress.</p>
          </div>
        </div>
      </div>

      <div className="content-wrapper flex flex-col lg:grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-12">
           <AuthErrorBanner message={errorMsg} />
           {successMsg && (
             <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm font-bold mb-4">
               <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
               <span>{successMsg}</span>
             </div>
           )}
        </div>

        {/* Submission Section (Employee/Everyone can submit) */}
        <div className="lg:col-span-5">
          <div className="glass-card p-8 bg-purple-600/[0.02]">
            <h3 className="text-xs font-black text-white uppercase tracking-[4px] mb-6 flex items-center gap-3">
              <Send size={18} className="text-purple-400" />
              Express Your Thoughts
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Subject Area</label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                        category === cat ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Feedback Content</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Share your perspective on culture, operations, or leadership..."
                  className="search-input w-full resize-none bg-black/20 border-white/5 py-3 text-sm italic font-medium placeholder:text-slate-600"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-purple-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
              >
                {submitting ? 'Transmitting...' : <><Send size={14} /> Submit Response</>}
              </button>
            </form>
          </div>
        </div>

        {/* History/Log Section */}
        <div className="lg:col-span-7">
          <div className="glass-card p-8 min-h-[500px]">
             <div className="flex items-center justify-between mb-8">
               <h3 className="text-xs font-black text-white uppercase tracking-[4px] flex items-center gap-3">
                 {isHr ? <Users size={18} className="text-blue-400" /> : <History size={18} className="text-blue-400" />}
                 {isHr ? 'Organizational Pulse' : 'My Submission History'}
               </h3>
               <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest">
                 {feedbacks.length} ENTRIES
               </div>
             </div>

             {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-8 h-8 border-2 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                  <span className="text-[10px] font-black text-slate-500 tracking-widest">Syncing Records...</span>
                </div>
             ) : feedbacks.length === 0 ? (
                <div className="text-center py-20 opacity-50">
                  <Info size={40} className="mx-auto text-slate-600 mb-4" />
                  <p className="text-xs font-black text-slate-500 uppercase tracking-wider">No Feedback History Found</p>
                </div>
             ) : (
                <div className="space-y-4">
                   {feedbacks.map((fb) => (
                      <div key={fb.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/20 transition-all group">
                         <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                               <span className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-[9px] font-black text-purple-400 uppercase tracking-widest">
                                  {fb.category}
                               </span>
                               {isHr && (
                                 <span className="text-xs font-black text-white uppercase tracking-tighter">
                                    {employees.find(e => e.id === fb.employee_id)?.name || 'Anonymous'}
                                 </span>
                               )}
                            </div>
                            <span className="text-[9px] font-bold text-slate-600">{new Date(fb.created_at).toLocaleString()}</span>
                         </div>
                         <p className="text-sm text-slate-300 font-medium leading-relaxed italic border-l-2 border-white/5 pl-4 py-1">
                            "{fb.content}"
                         </p>
                      </div>
                   ))}
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
