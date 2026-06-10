"use client";

import { useEffect, useState } from "react";
import { api, Employee } from "@/lib/api";
import { MessageSquare, Clock, CheckCircle2, XCircle, Info, ArrowRight } from "lucide-react";
import AuthErrorBanner from "@/components/AuthErrorBanner";

interface LeaveMessage {
  id: number;
  type: 'leave_update';
  title: string;
  body: string;
  status: string;
  timestamp: string;
  is_hr_pending: boolean;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<LeaveMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [leaves, profile, emps] = await Promise.all([
        api.getMyLeaves(),
        api.getProfile(),
        api.getEmployees()
      ]);
      
      const msgs: LeaveMessage[] = leaves.map((l: any) => {
        let statusText = "";
        let body = "";
        let is_hr_pending = false;

        if (l.status === "pending_teammate") {
          statusText = "Awaiting Colleague Review";
          body = `Your leave request is currently being reviewed by your colleague.`;
        } else if (l.status === "pending_hr") {
          statusText = "Awaiting HR Authorization";
          body = `Teammate has approved. Now pending final HR sign-off.`;
          is_hr_pending = true;
        } else if (l.status === "approved") {
          statusText = "Fully Approved";
          body = `Congratulations! Your leave request has been approved by both teammate and HR.`;
        } else if (l.status === "rejected") {
          statusText = "Request Declined";
          body = `Your leave request was declined. Feedback: ${l.hr_feedback || l.teammate_feedback || 'No feedback provided.'}`;
        } else if (l.status === "cancelled") {
          statusText = "Cancelled by User";
          body = `You have cancelled this leave request.`;
        }

        return {
          id: l.id,
          type: 'leave_update',
          title: `Leave Request #${l.id}`,
          body,
          status: statusText,
          timestamp: l.created_at,
          is_hr_pending
        };
      });

      // Add Mentor Notification
      if (profile.mentor_id) {
        const mentor = emps.find(e => e.id === profile.mentor_id);
        msgs.unshift({
          id: 9999 + profile.mentor_id,
          type: 'leave_update', // reusing the type for UI consistency
          title: "New Mentor Assigned",
          body: `HR has assigned ${mentor?.name || 'a senior professional'} as your official mentor. Reach out to them to begin your mentorship journey.`,
          status: "Mentorship Active",
          timestamp: new Date().toISOString(),
          is_hr_pending: false
        });
      }

      // Add Learning Path Notification
      if (profile.learning_path) {
        msgs.unshift({
          id: 8888,
          type: 'leave_update',
          title: "Learning Path Enrolled",
          body: "A customized professional development plan has been allocated to your profile. Check the Learning Path tab for details.",
          status: "Education Active",
          timestamp: new Date().toISOString(),
          is_hr_pending: false
        });
      }

      setMessages(msgs);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
            <MessageSquare size={24} />
          </div>
          <div>
            <h1 className="page-title text-white">System Messages</h1>
            <p className="page-subtitle">Track your requests and system notifications in real-time.</p>
          </div>
        </div>
      </div>

      <div className="content-wrapper">
        <AuthErrorBanner message={errorMsg} />

        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
            <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Scanning Communication Channels...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="glass-card p-20 flex flex-col items-center justify-center text-center">
            <Info size={48} className="text-slate-600 mb-4" />
            <h3 className="text-xl font-black text-white uppercase tracking-tighter">No Messages Found</h3>
            <p className="text-sm text-slate-500 font-medium">Your communication log is currently empty.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="glass-card p-6 flex items-start gap-6 hover:border-blue-500/30 transition-all group">
                <div className={`mt-1 p-3 rounded-xl ${
                  msg.status.includes("Approved") ? 'bg-emerald-500/10 text-emerald-500' :
                  msg.status.includes("Declined") || msg.status.includes("Cancelled") ? 'bg-red-500/10 text-red-500' :
                  'bg-amber-500/10 text-amber-500'
                }`}>
                  {msg.status.includes("Approved") ? <CheckCircle2 size={24} /> :
                   msg.status.includes("Declined") || msg.status.includes("Cancelled") ? <XCircle size={24} /> :
                   <Clock size={24} className="animate-pulse" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">{msg.title}</h3>
                    <span className="text-[10px] font-bold text-slate-500">{new Date(msg.timestamp).toLocaleString()}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${
                      msg.status.includes("Approved") ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                      msg.status.includes("Declined") || msg.status.includes("Cancelled") ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                      'bg-amber-500/10 border-amber-500/20 text-amber-500'
                    }`}>
                      {msg.status}
                    </span>
                    {msg.is_hr_pending && (
                      <span className="flex items-center gap-1 text-[9px] font-black text-blue-400 uppercase tracking-widest animate-pulse">
                        <ArrowRight size={10} /> Currently with HR
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-400 font-medium leading-relaxed italic">
                    "{msg.body}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
