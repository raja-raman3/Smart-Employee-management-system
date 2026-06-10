"use client";

import { useEffect, useState, useCallback } from "react";
import { api, Employee } from "@/lib/api";
import AuthErrorBanner from "@/components/AuthErrorBanner";
import { 
  ClipboardCheck, Clock, CheckCircle2, XCircle, RefreshCcw, UserPlus, FileText, AlertTriangle, 
  Calendar, User, ArrowRight, ShieldAlert
} from "lucide-react";

export default function ApprovalsPage() {
  const [colleagueRequests, setColleagueRequests] = useState<any[]>([]);
  const [hrRequests, setHrRequests] = useState<any[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [me, setMe] = useState<Employee | null>(null);
  
  // Tabs
  const [activeTab, setActiveTab] = useState<"teammate" | "hr">("teammate");

  // Modals
  const [teammateModal, setTeammateModal] = useState<{isOpen: boolean, reqId: number | null}>({isOpen: false, reqId: null});
  const [teammateReason, setTeammateReason] = useState("");
  const [reallocateToId, setReallocateToId] = useState<number | "">("");

  const [hrModal, setHrModal] = useState<{isOpen: boolean, reqId: number | null}>({isOpen: false, reqId: null});
  const [hrReasonType, setHrReasonType] = useState("emergency");
  const [hrCustomReason, setHrCustomReason] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const profileData = await api.getProfile();
      setMe(profileData);

      const empsData = await api.getEmployees();
      setEmployees(empsData.filter(e => e.id !== profileData.id));

      // Fetch colleague queue (always)
      const colReqs = await api.getColleaguePendingLeaves();
      setColleagueRequests(colReqs);

      // Fetch HR queue only if user is HR or admin
      if (profileData.is_hr || profileData.email === "admin@smarthr.io") {
        try {
          const hrReqs = await api.getHrPendingLeaves();
          setHrRequests(hrReqs);
        } catch {
          setHrRequests([]);
        }
      } else {
        setHrRequests([]);
      }

    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to load approvals");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const flash = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Basic Approval (Direct)
  const handleApprove = async (type: "teammate" | "hr", reqId: number) => {
    setActionLoading(true);
    setErrorMsg(null);
    try {
      if (type === "hr") {
        await api.leaveHrAction("approve", [reqId]);
        flash("✓ Leave approved by HR. Employee tasks transferred.");
      } else {
        await api.leaveTeammateAction("approve", [reqId]);
        flash("✓ Task delegation accepted. Request forwarded to HR.");
      }
      await loadData();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : `Failed to approve request`);
    } finally {
      setActionLoading(false);
    }
  };

  // Teammate Form Submit
  const handleTeammateActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teammateModal.reqId) return;
    
    const isReallocating = reallocateToId !== "";
    const actionVal = isReallocating ? "reallocate" : "reject";

    if (!teammateReason.trim()) {
      alert("Please provide a reason for this decision.");
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    try {
      await api.leaveTeammateAction(
        actionVal, 
        [teammateModal.reqId], 
        teammateReason,
        isReallocating ? Number(reallocateToId) : undefined
      );
      setTeammateModal({isOpen: false, reqId: null});
      setTeammateReason("");
      setReallocateToId("");
      const targetColleague = employees.find(e => e.id === Number(reallocateToId));
      flash(isReallocating ? `✓ Request successfully transferred to ${targetColleague?.name || 'selected colleague'}.` : "✓ Request declined with reason.");
      await loadData();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : `Failed to process teammate action`);
    } finally {
      setActionLoading(false);
    }
  };

  // HR Form Submit
  const handleHrActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hrModal.reqId) return;

    let finalReason = hrReasonType;
    if (hrReasonType === "emergency") {
       finalReason = "Emergency situation or important operations today";
    } else if (hrReasonType === "capacity") {
       finalReason = "Team capacity is critically low; cannot approve absence";
    } else if (hrReasonType === "custom") {
       finalReason = hrCustomReason;
    }

    if (hrReasonType === "custom" && !hrCustomReason.trim()) {
       alert("Please provide the custom rejection reason.");
       return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    try {
      await api.leaveHrAction("reject", [hrModal.reqId], finalReason);
      setHrModal({isOpen: false, reqId: null});
      setHrReasonType("emergency");
      setHrCustomReason("");
      flash("✓ Leave request denied with HR feedback sent to employee.");
      await loadData();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : `Failed to process HR rejection`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="management-bg min-h-screen pb-20 relative">
      <div className="page-header relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20 shadow-lg shadow-orange-500/5">
                <ClipboardCheck size={28} />
            </div>
            <div>
              <h1 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: '-0.5px' }}>
                  Leave Approvals <span style={{ fontWeight: 500, color: "#5d5e7a", fontSize: "14px", marginLeft: "10px" }}>Management Workflow</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium mt-1 uppercase tracking-widest">Two-stage approval: Colleague → HR</p>
            </div>
        </div>
      </div>

      <AuthErrorBanner message={errorMsg} />

      {/* Success Flash */}
      {successMsg && (
        <div className="content-wrapper">
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-sm font-black animate-pulse">
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        </div>
      )}

      <div className="content-wrapper">
        {/* Module Switcher Tabs */}
        <div className="flex gap-4 border-b border-white/10 mb-8 pb-4">
          <button 
            onClick={() => setActiveTab("teammate")}
            style={{ minWidth: "220px" }}
            className={`px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === "teammate" 
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20 scale-105" 
                : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
               <UserPlus size={16} /> Colleague Queue
               {colleagueRequests.length > 0 && (
                 <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] ml-1">
                   {colleagueRequests.length}
                 </span>
               )}
            </div>
          </button>
          
          {(me?.is_hr || me?.email === "admin@smarthr.io") && (
            <button 
              onClick={() => setActiveTab("hr")}
              style={{ minWidth: "220px" }}
              className={`px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === "hr" 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20 scale-105" 
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                 <ShieldAlert size={16} /> HR Authorization
                 {hrRequests.length > 0 && (
                   <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] ml-1">
                     {hrRequests.length}
                   </span>
                 )}
              </div>
            </button>
          )}
        </div>

        {/* Info Banner */}
        <div className={`mb-6 p-4 rounded-2xl border text-xs font-medium ${
          activeTab === "teammate"
            ? "bg-orange-500/5 border-orange-500/20 text-orange-300"
            : "bg-blue-500/5 border-blue-500/20 text-blue-300"
        }`}>
          {activeTab === "teammate" ? (
            <span>📋 <strong>Colleague Queue:</strong> These employees have selected you to handle their tasks while on leave. Review and accept, decline, or forward to another colleague.</span>
          ) : (
            <span>🛡️ <strong>HR Authorization:</strong> These leave requests have been accepted by the delegated colleague and now need your final sign-off. You may approve or reject with a reason.</span>
          )}
        </div>

        {/* Current Active List */}
        <div className="glass-card p-6 border-white/5 relative z-10">
          <div className={`absolute top-0 left-0 w-2 h-full bg-gradient-to-b ${activeTab === 'teammate' ? 'from-orange-400 to-red-500' : 'from-blue-400 to-indigo-500'}`} />
          
          <div className="flex items-center justify-between mb-6 pl-4">
              <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Clock size={16} className={activeTab === 'teammate' ? "text-orange-400" : "text-blue-400"} /> 
                  {activeTab === 'teammate' ? "Delegated Task Review" : "HR Final Authorization"}
              </h3>
              <button onClick={loadData} disabled={loading} className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                  <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
              </button>
          </div>

          <div className="space-y-4 pl-4">
            {loading ? (
               <div className="p-10 text-center text-slate-400 font-black uppercase tracking-widest text-xs animate-pulse">
                 Loading Approval Queue...
               </div>
            ) : (
                activeTab === "teammate" ? (
                  colleagueRequests.length === 0 ? (
                    <EmptyState type="teammate" />
                  ) : colleagueRequests.map(req => (
                    <RequestCard 
                      key={req.id} 
                      req={req} 
                      type="teammate" 
                      onApprove={handleApprove} 
                      onReject={() => setTeammateModal({isOpen: true, reqId: req.id})}
                      actionLoading={actionLoading}
                    />
                  ))
                ) : (
                  hrRequests.length === 0 ? (
                    <EmptyState type="hr" />
                  ) : hrRequests.map(req => (
                    <RequestCard 
                      key={req.id} 
                      req={req} 
                      type="hr" 
                      onApprove={handleApprove} 
                      onReject={() => setHrModal({isOpen: true, reqId: req.id})}
                      actionLoading={actionLoading}
                    />
                  ))
                )
            )}
          </div>
        </div>
      </div>

      {/* TEAMMATE MODAL */}
      {teammateModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card p-8 w-full max-w-lg border border-red-500/30 shadow-2xl shadow-red-500/10">
            <h3 className="text-xl font-black text-white mb-2 flex items-center gap-2"><AlertTriangle className="text-red-500"/> Decline or Forward Request</h3>
            <p className="text-xs text-slate-400 mb-6 font-medium">Cannot accept this workload? Either explain to the applicant why not, OR choose a different colleague to forward this request to.</p>
            
            <form onSubmit={handleTeammateActionSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-2">Message Transfer / Reason for Rejection</label>
                <textarea 
                  className="search-input w-full bg-[#1a1a1a] resize-none" rows={3}
                  value={teammateReason}
                  onChange={e => setTeammateReason(e.target.value)}
                  placeholder="Explain why you are unable to fulfill this role..."
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-1">Optional: Forward to Another Colleague</label>
                <p className="text-[9px] text-slate-500 mb-3 font-medium">Select someone who is better suited for this task delegation.</p>
                <select 
                  className="search-input w-full bg-[#1a1a1a]"
                  value={reallocateToId}
                  onChange={e => setReallocateToId(e.target.value === "" ? "" : Number(e.target.value))}
                >
                  <option value="">-- No Forwarding (Decide to Reject) --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.email})</option>)}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button type="button" onClick={() => setTeammateModal({isOpen: false, reqId: null})} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-300 hover:bg-white/5 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 disabled:opacity-50">
                  {actionLoading ? "Processing..." : (reallocateToId ? "Forward Request" : "Decline Request")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HR MODAL */}
      {hrModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card p-8 w-full max-w-lg border border-red-500/30 shadow-2xl shadow-red-500/10">
            <h3 className="text-xl font-black text-white mb-2 flex items-center gap-2"><ShieldAlert className="text-red-500"/> HR Rejection — Mandatory Feedback</h3>
            <p className="text-xs text-slate-400 mb-6 font-medium">Select a reason for denial. This will be sent to the employee as an official HR alert on their leave dashboard.</p>
            
            <form onSubmit={handleHrActionSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-2">Rejection Category</label>
                <select 
                  className="search-input w-full bg-[#1a1a1a]"
                  value={hrReasonType}
                  onChange={e => setHrReasonType(e.target.value)}
                >
                  <option value="emergency">🚨 Emergency Situation / Critical Operations Today</option>
                  <option value="capacity">⚠️ Team Capacity Critically Low — Cannot Allow Absence</option>
                  <option value="custom">✏️ Custom Reason...</option>
                </select>
              </div>

              {hrReasonType === "custom" && (
                <div>
                  <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-2">Provide Custom Reason</label>
                  <textarea 
                    autoFocus
                    required
                    className="search-input w-full bg-[#1a1a1a] resize-none" rows={3}
                    value={hrCustomReason}
                    onChange={e => setHrCustomReason(e.target.value)}
                    placeholder="Enter explicit HR reason for denial..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button type="button" onClick={() => setHrModal({isOpen: false, reqId: null})} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-300 hover:bg-white/5 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20 disabled:opacity-50">
                  {actionLoading ? "Processing..." : "Enforce Denial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Subcomponents

function EmptyState({ type }: { type: 'teammate' | 'hr' }) {
  return (
    <div className="p-10 text-center bg-white/2 rounded-2xl border border-dashed border-white/5">
      <div className="w-16 h-16 mx-auto bg-green-500/10 rounded-full flex items-center justify-center mb-4">
        <CheckCircle2 size={32} className="text-green-500" />
      </div>
      <div className="text-xs font-black text-white uppercase tracking-tight">All Clear</div>
      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
        {type === 'teammate' 
          ? "No colleagues have delegated tasks to you yet." 
          : "No leave applications awaiting HR authorization."
        }
      </div>
    </div>
  );
}

function RequestCard({ req, type, onApprove, onReject, actionLoading }: { 
  req: any, 
  type: "teammate" | "hr", 
  onApprove: (t: "teammate"|"hr", id: number) => any, 
  onReject: () => any,
  actionLoading: boolean
}) {
  const startDate = new Date(req.start_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const endDate = new Date(req.end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const days = Math.ceil((new Date(req.end_date).getTime() - new Date(req.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="flex flex-col md:flex-row items-start justify-between gap-6 p-5 rounded-2xl border border-white/10 bg-white/2 hover:bg-white/5 transition-all hover:scale-[1.005]">
        <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className={`px-3 py-1 ${type === 'teammate' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'} text-[10px] font-black uppercase rounded-lg tracking-widest`}>
                    {type === "teammate" ? "Task Handover" : "HR Review"}
                </span>
                <span className="text-[10px] font-black text-slate-600 bg-white/5 px-2 py-1 rounded-md">REQ-{req.id}</span>
                <span className="text-[10px] font-bold text-slate-500">{days} day{days !== 1 ? "s" : ""}</span>
            </div>
            
            {/* Employee Names */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <User size={12} className="text-indigo-400 shrink-0" />
                <div>
                  <div className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Applicant</div>
                  <div className="text-xs font-black text-white">{req.employee_name || `EMP-${req.employee_id}`}</div>
                  <div className="text-[10px] text-slate-500">{req.employee_email}</div>
                </div>
              </div>
              {type === "hr" && (
                <div className="flex items-center gap-2">
                  <ArrowRight size={12} className="text-green-400 shrink-0" />
                  <div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Delegate (Accepted)</div>
                    <div className="text-xs font-black text-white">{req.allocated_employee_name || `EMP-${req.allocated_employee_id}`}</div>
                    <div className="text-[10px] text-slate-500">{req.allocated_employee_email}</div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
              <Calendar size={12} className="text-slate-500" />
              <span className="text-white font-black">{startDate}</span>
              <span>to</span>
              <span className="text-white font-black">{endDate}</span>
            </div>
            <div className="text-[11px] text-slate-500 italic bg-white/3 rounded-xl px-3 py-2 border border-white/5">
              "{req.reason}"
            </div>
            {req.teammate_feedback && (
              <div className="text-[10px] text-orange-300 bg-orange-500/10 rounded-lg px-3 py-2 border border-orange-500/20">
                <span className="font-black uppercase">Colleague Note:</span> {req.teammate_feedback}
              </div>
            )}
        </div>
        
        <div className="flex flex-row md:flex-col items-center gap-3 w-full md:w-auto shrink-0">
            <button 
                onClick={onReject}
                disabled={actionLoading}
                className="flex-1 md:flex-none px-5 py-3 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
                <XCircle size={14} /> {type === "teammate" ? "Decline" : "Reject"}
            </button>
            <button 
                onClick={() => onApprove(type, req.id)}
                disabled={actionLoading}
                className="flex-1 md:flex-none px-5 py-3 bg-green-600 text-white hover:bg-green-500 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-900/20 disabled:opacity-50"
            >
                <CheckCircle2 size={14} /> {type === "teammate" ? "Accept" : "Approve"}
            </button>
        </div>
    </div>
  );
}
