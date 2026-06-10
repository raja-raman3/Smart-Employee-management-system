"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, CheckCircle, RefreshCcw, Key, ChevronRight } from "lucide-react";

export default function ChangePasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.changePassword(newPassword);
      setSuccess("Your system password has been updated and synchronized.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error updating password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-16 px-6">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Key size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900">Security Center</h1>
            <p className="text-slate-500 font-medium">Manage your system credentials and access</p>
          </div>
        </div>
      </header>

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[32px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.04)] p-8 md:p-12"
      >
        <div className="flex items-center gap-3 mb-10 pb-6 border-b border-slate-50">
          <ShieldCheck className="text-blue-600" size={28} />
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Update System Key</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-5 bg-red-50 border border-red-100 text-red-600 text-sm rounded-2xl font-bold flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
              {error}
            </div>
          )}
          
          {success && (
            <div className="p-5 bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm rounded-2xl font-bold flex items-center gap-3">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">New System Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-slate-900 font-mono focus:outline-none focus:ring-4 focus:ring-blue-50 focus:bg-white focus:border-blue-400 transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Confirm Identity Key</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-slate-900 font-mono focus:outline-none focus:ring-4 focus:ring-blue-50 focus:bg-white focus:border-blue-400 transition-all shadow-sm"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-2xl shadow-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-4 group disabled:opacity-50"
          >
            {loading ? (
              <RefreshCcw className="animate-spin" size={20} />
            ) : (
              <>
                Update Enterprise Credentials
                <div className="p-1 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                  <ChevronRight size={16} />
                </div>
              </>
            )}
          </button>
        </form>

        <div className="mt-12 p-6 bg-slate-50 rounded-[24px] border border-slate-100">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4">Security Protocol</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-[11px] text-slate-500 font-medium leading-relaxed">
              <div className="text-blue-600 font-black mb-1">Complexity</div>
              Passwords must be 6+ characters for local system compliance.
            </div>
            <div className="text-[11px] text-slate-500 font-medium leading-relaxed">
              <div className="text-blue-600 font-black mb-1">Scope</div>
              Updates apply to all linked employee profiles in this partition.
            </div>
            <div className="text-[11px] text-slate-500 font-medium leading-relaxed">
              <div className="text-blue-600 font-black mb-1">Safety</div>
              Always log out of public sessions after updating credentials.
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
