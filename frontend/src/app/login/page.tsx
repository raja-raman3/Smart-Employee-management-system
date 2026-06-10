"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Shield, Globe, Terminal, ShieldCheck, ChevronRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"login" | "forgot">("login");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.login(email, password);
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.forgotPassword(email);
      setSuccess(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error sending reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh p-4 overflow-hidden relative">
      {/* Light Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-blue-100/50 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] bg-indigo-50/50 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[460px] z-10"
      >
        <div className="bg-white rounded-[40px] p-10 md:p-12 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] border border-slate-100">
          {/* Logo & Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-8">
              <motion.div 
                whileHover={{ rotate: 5, scale: 1.05 }}
                className="w-20 h-20 rounded-[24px] bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-2xl shadow-blue-500/30"
              >
                <ShieldCheck size={40} />
              </motion.div>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
              Smart<span className="text-blue-600">HR</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm">Empowering Your Workforce with AI</p>
          </div>

          <AnimatePresence mode="wait">
            {view === "login" ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <form onSubmit={handleLogin} className="space-y-6">
                  {error && (
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold animate-shake">
                      {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                      <input
                        type="email"
                        placeholder="Work Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-14 pr-4 py-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white focus:border-blue-400 transition-all font-medium"
                        required
                      />
                    </div>

                    <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                      <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-14 pr-4 py-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:bg-white focus:border-blue-400 transition-all font-medium"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button 
                      type="button" 
                      onClick={() => setView("forgot")}
                      className="text-xs text-slate-400 hover:text-blue-600 transition-colors font-bold"
                    >
                      Forgot access key?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-5 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 group disabled:opacity-50 active:scale-[0.98]"
                  >
                    {loading ? "Synchronizing..." : "Access Dashboard"}
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>

                {/* Social Login Mock */}
                <div className="mt-12">
                  <div className="relative flex items-center justify-center mb-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-100"></div>
                    </div>
                    <span className="relative px-4 bg-white text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Universal Auth</span>
                  </div>

                  <div className="grid grid-cols-3 gap-5">
                    {[Globe, Terminal, Shield].map((Icon, i) => (
                      <button key={i} className="flex justify-center p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-all active:scale-95">
                        <Icon size={24} />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-black text-slate-900 mb-3">Recover Access</h3>
                  <p className="text-slate-500 text-sm px-4 font-medium">Reset your system credentials via linked work email.</p>
                </div>

                {success && (
                  <div className="p-4 rounded-2xl bg-blue-50 text-blue-700 text-xs font-bold mb-6 flex items-center gap-3">
                    <ShieldCheck size={18} />
                    {success}
                  </div>
                )}

                <form onSubmit={handleForgot} className="space-y-6">
                  <input
                    type="email"
                    placeholder="Work Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all font-medium"
                    required
                  />

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-black text-white font-extrabold py-5 rounded-2xl shadow-xl transition-all"
                  >
                    Dispatch Reset Link
                  </button>

                  <button 
                    type="button" 
                    onClick={() => setView("login")}
                    className="w-full text-xs text-slate-400 hover:text-slate-900 transition-colors font-bold"
                  >
                    Return to Login
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Branding Footer */}
        <p className="text-center mt-10 text-[10px] text-slate-400 uppercase font-black tracking-[0.3em] flex items-center justify-center gap-3">
          <span className="w-8 h-[1px] bg-slate-200"></span>
          Enterprise System v3.0
          <span className="w-8 h-[1px] bg-slate-200"></span>
        </p>
      </motion.div>
    </div>
  );
}
