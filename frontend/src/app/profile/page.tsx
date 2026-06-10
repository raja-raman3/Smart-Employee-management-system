"use client";

import { useEffect, useState, useRef } from "react";
import { api, Employee } from "@/lib/api";
import { 
  User, Fingerprint, Calendar, Phone, Globe, MapPin, Camera, Mail, Building2, ShieldCheck
} from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'db' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const data = await api.getProfile();
      setProfile(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !profile) return;
      try {
          const res = await api.uploadProfilePhoto(profile.id, file);
          setProfile(prev => prev ? { ...prev, profile_photo: res.url } : null);
          setMessage({ text: "Profile photo updated successfully!", type: 'success' });
      } catch (err: any) {
          setMessage({ text: "Photo upload failed.", type: 'db' });
      }
  };

  if (loading) return <div className="content-wrapper text-slate-400">Loading Profile...</div>;
  if (!profile) return <div className="content-wrapper text-slate-400">Profile not found. Please log in again.</div>;

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                <User size={24} />
            </div>
            <h1 style={{ fontSize: "22px", fontWeight: 900 }}>My Institutional Identity</h1>
        </div>
      </div>

      <div className="content-wrapper">
        <div className="max-w-4xl mx-auto">
            <div className="glass-card p-12 relative overflow-hidden">
                {/* Decorative Pattern */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
                
                <div className="flex flex-col md:flex-row items-center gap-10 mb-12 border-b border-white/5 pb-12">
                    <div className="relative group">
                        <div className="w-40 h-40 rounded-3xl bg-slate-800 border-4 border-white/5 overflow-hidden flex items-center justify-center shadow-2xl">
                            {profile.profile_photo ? (
                                <img src={profile.profile_photo} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <User size={64} className="text-slate-600" />
                            )}
                        </div>
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute -bottom-3 -right-3 w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xl hover:bg-blue-700 transition-all active:scale-90"
                        >
                            <Camera size={20} />
                        </button>
                        <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handlePhotoUpload} />
                    </div>
                    
                    <div className="text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                             <h2 className="text-4xl font-black text-white">{profile.name}</h2>
                             <ShieldCheck className="text-blue-500" size={24} />
                        </div>
                        <p className="text-slate-500 font-black uppercase tracking-[4px] text-xs mb-6">
                            Verified Personnel // {profile.employee_id_str || 'NO ID ASSIGNED'}
                        </p>
                        
                        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                            <div className="px-4 py-2 bg-white/5 rounded-lg border border-white/5 flex items-center gap-2">
                                <Mail size={14} className="text-blue-400" />
                                <span className="text-xs font-bold text-slate-300">{profile.email}</span>
                            </div>
                            <div className="px-4 py-2 bg-white/5 rounded-lg border border-white/5 flex items-center gap-2">
                                <Building2 size={14} className="text-orange-400" />
                                <span className="text-xs font-bold text-slate-300">Dept ID: {profile.department_id}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {message && (
                    <div className={`mb-10 p-4 rounded-xl font-bold text-xs border ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                      {message.text}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Fingerprint size={14} /> Identification Matrix
                            </h3>
                            <div className="space-y-4">
                                <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                    <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Aadhaar Reference</div>
                                    <div className="text-lg font-black text-white tracking-wider">{profile.aadhaar_number || 'NOT LINKED'}</div>
                                </div>
                                <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                    <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Date of Birth</div>
                                    <div className="text-lg font-black text-white tracking-wider">{profile.dob || 'NOT RECORDED'}</div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Phone size={14} /> Communication
                            </h3>
                            <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Verified Mobile</div>
                                <div className="text-lg font-black text-white">{profile.mobile_number || 'N/A'}</div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <Globe size={14} /> Linguistics
                            </h3>
                            <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Knowledge Proficiencies</div>
                                <div className="text-lg font-black text-white">{profile.languages_known || 'N/A'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div>
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <MapPin size={14} /> Jurisdictional Address
                            </h3>
                            <div className="space-y-4">
                                <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                    <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Permanent Residence</div>
                                    <div className="text-sm font-bold text-slate-300 leading-relaxed">
                                        {profile.permanent_address || 'NO PERMANENT ADDRESS RECORDED'}
                                    </div>
                                </div>
                                <div className="p-5 bg-white/2 rounded-2xl border border-white/5">
                                    <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Temporary Residency</div>
                                    <div className="text-sm font-bold text-slate-300 leading-relaxed">
                                        {profile.temporary_address || 'NO TEMPORARY ADDRESS RECORDED'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="mt-16 pt-8 border-t border-white/5 text-center">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[2px]">
                        Institutional Data Securely Encrypted // System Alpha 2026
                    </p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
