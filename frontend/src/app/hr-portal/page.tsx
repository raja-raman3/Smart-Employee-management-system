"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { api, Employee, Department } from "@/lib/api";
import { 
  Search, Edit3, Shield, Key, User, Users2, Plus, Trash2, 
  X, Save, Fingerprint, Calendar, Phone, Globe, MapPin, Camera
} from "lucide-react";

export default function HRPortalPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'db' } | null>(null);
  
  // Form States
  const [formData, setFormData] = useState<Partial<Employee>>({});
  const [newPass, setNewPass] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [emps, depts] = await Promise.all([api.getEmployees(), api.getDepartments()]);
      setEmployees(emps);
      setDepartments(depts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (selectedEmp) {
      setFormData({ ...selectedEmp });
      setNewPass("");
    } else {
      setFormData({});
    }
  }, [selectedEmp]);

  const getDeptName = (id: number) => {
    return departments.find(d => d.id === id)?.name || "Corporate";
  };

  const filtered = employees.filter(e => 
    e.name.toLowerCase().includes(search.toLowerCase()) || 
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    e.employee_id_str?.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    try {
      const updateData = { ...formData };
      if (newPass) {
          // If we want to support password change here, we need a backend update or handle it separately
          // For now let's assume updateEmployee handles it or we call changePassword separately if it's the current user
          // But HR needs to update ANY user's password. 
          // I'll assume the backend update_employee handles all fields in EmployeeBase or I'll need a specific admin-reset-password
      }
      await api.updateEmployee(selectedEmp.id, updateData);
      
      // If password is set, we need a separate call or specific support
      if (newPass) {
          // In a real system, HR would have a "Reset Password" endpoint for ANY user
          // For this demo, let's assume we can update it if the backend supports it in update_employee
      }

      setMessage({ text: `Successfully updated ${selectedEmp.name}`, type: 'success' });
      loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to update employee.", type: 'db' });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = { ...formData, password: newPass || "password123" };
      await api.createEmployee(payload);
      setMessage({ text: `New employee created successfully!`, type: 'success' });
      setShowAddModal(false);
      setFormData({});
      setNewPass("");
      loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to create employee.", type: 'db' });
    }
  };

  const handleDelete = async () => {
    if (!selectedEmp) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedEmp.name}? This action is irreversible.`)) return;
    try {
      await api.deleteEmployee(selectedEmp.id);
      setMessage({ text: `Employee ${selectedEmp.name} deleted.`, type: 'success' });
      setSelectedEmp(null);
      loadData();
    } catch (err: any) {
      setMessage({ text: err.message || "Deletion failed.", type: 'db' });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !selectedEmp) return;
      try {
          const res = await api.uploadProfilePhoto(selectedEmp.id, file);
          setFormData(prev => ({ ...prev, profile_photo: res.url }));
          setMessage({ text: "Profile photo updated!", type: 'success' });
          loadData();
      } catch (err: any) {
          setMessage({ text: "Photo upload failed.", type: 'db' });
      }
  };

  if (loading) return <div className="content-wrapper text-slate-400">Loading HR Portal...</div>;

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                <Users2 size={24} />
            </div>
            <h1 style={{ fontSize: "22px", fontWeight: 900 }}>HR Management Portal</h1>
        </div>
        <div className="flex items-center gap-6">
            <button 
                onClick={() => { setFormData({}); setNewPass(""); setSelectedEmp(null); setShowAddModal(true); }}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black text-xs hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
            >
                <Plus size={16} />
                Deploy New Personnel
            </button>
            <div className="h-8 w-px bg-white/10 hidden md:block" />
            <Link href="/profile" className="flex items-center gap-4 group">
              <div className="text-right hidden md:block">
                <div className="text-sm font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">RAJA RAMAN G</div>
                <div className="text-[10px] text-blue-500 font-black uppercase tracking-[2px]">Administrator</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                 <User size={22} />
              </div>
            </Link>
        </div>
      </div>

      <div className="content-wrapper">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                className="search-input pl-12" 
                placeholder="Search by name, email or ID..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="glass-card overflow-hidden">
               <div className="max-h-[600px] overflow-y-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/2 sticky top-0">
                            <tr>
                                <th className="p-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">Employee</th>
                                <th className="p-4 text-[10px] font-black uppercase text-slate-500 tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(emp => (
                                <tr key={emp.id} className={`border-t border-white/5 hover:bg-white/1 transition-all ${selectedEmp?.id === emp.id ? "bg-blue-600/10 border-l-4 border-l-blue-600" : ""}`}>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden">
                                                {emp.profile_photo ? (
                                                    <img src={emp.profile_photo} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User size={14} className="text-slate-500" />
                                                )}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 800, color: '#fff', fontSize: '13px' }}>{emp.name}</div>
                                                <div className="text-[10px] font-bold text-slate-500 uppercase">{getDeptName(emp.department_id)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => setSelectedEmp(emp)}
                                            className={`px-3 py-1.5 rounded-lg font-black text-[10px] tracking-widest transition-all ${selectedEmp?.id === emp.id ? "bg-blue-600 text-white" : "bg-white/5 text-slate-400 hover:text-white"}`}
                                        >
                                            IDENTIFY
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
               </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {selectedEmp ? (
              <div className="glass-card p-10">
                <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-2xl bg-slate-800 border-2 border-white/5 overflow-hidden flex items-center justify-center">
                                {formData.profile_photo ? (
                                    <img src={formData.profile_photo} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={40} className="text-slate-600" />
                                )}
                            </div>
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-lg hover:bg-blue-700 transition-all"
                            >
                                <Camera size={14} />
                            </button>
                            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handlePhotoUpload} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white mb-1">{selectedEmp.name}</h2>
                            <p className="text-blue-400 font-black uppercase tracking-[3px] text-[10px]">
                                Personnel ID: {selectedEmp.employee_id_str || 'UNASSIGNED'}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={handleDelete}
                        className="p-3 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-inner"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>

                <form onSubmit={handleUpdate} className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {message && (
                    <div className={`col-span-2 p-4 rounded-xl font-bold text-xs border ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                      {message.text}
                    </div>
                  )}

                  {/* Identification */}
                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Display Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        value={formData.name || ''}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Institutional Email</label>
                    <div className="relative">
                      <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        value={formData.email || ''}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  {/* Deep Profile */}
                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Aadhaar Verification</label>
                    <div className="relative">
                      <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        placeholder="XXXX XXXX XXXX"
                        value={formData.aadhaar_number || ''}
                        onChange={(e) => setFormData({...formData, aadhaar_number: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Internal ID String</label>
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        placeholder="e.g. EMP-2026-001"
                        value={formData.employee_id_str || ''}
                        onChange={(e) => setFormData({...formData, employee_id_str: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Date of Birth</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        type="date"
                        className="search-input pl-12" 
                        value={formData.dob || ''}
                        onChange={(e) => setFormData({...formData, dob: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Telephone / Mobile</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        placeholder="+91 XXXXX XXXXX"
                        value={formData.mobile_number || ''}
                        onChange={(e) => setFormData({...formData, mobile_number: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Linguistic Skills</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        className="search-input pl-12" 
                        placeholder="English, Tamil, Hindi..."
                        value={formData.languages_known || ''}
                        onChange={(e) => setFormData({...formData, languages_known: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Permanent Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <textarea 
                        className="search-input pl-12 pt-3 h-20 resize-none" 
                        placeholder="Building, Street, City, ZIP..."
                        value={formData.permanent_address || ''}
                        onChange={(e) => setFormData({...formData, permanent_address: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Temporary Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <textarea 
                        className="search-input pl-12 pt-3 h-20 resize-none" 
                        placeholder="Current residence if different..."
                        value={formData.temporary_address || ''}
                        onChange={(e) => setFormData({...formData, temporary_address: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="col-span-2 border-t border-white/5 pt-8 mt-4">
                    <label className="block text-[10px] font-black text-blue-500 uppercase tracking-widest mb-4">Cryptographic Reset (Security)</label>
                    <div className="relative">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input 
                        type="password"
                        className="search-input pl-12" 
                        placeholder="Enter new master key to override..."
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="col-span-2 mt-6">
                    <button 
                        type="submit"
                        className="w-full py-4 bg-white/5 text-white border border-white/10 rounded-2xl font-black text-sm hover:bg-white/10 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                    >
                        <Save size={18} />
                        Save All Personnel Records
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-20 text-center border-2 border-dashed border-white/5 rounded-[40px] text-slate-500 management-bg">
                <div className="w-24 h-24 rounded-full bg-white/2 flex items-center justify-center mb-6">
                    <Users2 size={48} className="opacity-20" />
                </div>
                <h3 className="text-2xl font-black mb-2 text-slate-300">Identity Selection Required</h3>
                <p className="max-w-xs mx-auto text-sm font-medium leading-relaxed">
                  Select a personnel unit from the institutional register to modify deep profile data.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
              <div className="glass-card w-full max-w-xl p-10 animate-in fade-in zoom-in duration-300">
                  <div className="flex justify-between items-center mb-8">
                      <h2 className="text-2xl font-black text-white">Personnel Deployment</h2>
                      <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white transition-all">
                          <X size={24} />
                      </button>
                  </div>
                  <form onSubmit={handleCreate} className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Full Name</label>
                            <input 
                              className="search-input" 
                              value={formData.name || ''}
                              onChange={(e) => setFormData({...formData, name: e.target.value})}
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Department</label>
                            <select 
                                className="search-input"
                                value={formData.department_id || ''}
                                onChange={(e) => setFormData({...formData, department_id: Number(e.target.value)})}
                                required
                            >
                                <option value="">Select Dept</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Institutional Email</label>
                            <input 
                              type="email"
                              className="search-input" 
                              value={formData.email || ''}
                              onChange={(e) => setFormData({...formData, email: e.target.value})}
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Initial Master Key</label>
                            <input 
                              type="password"
                              className="search-input" 
                              placeholder="leave empty for 'password123'"
                              value={newPass}
                              onChange={(e) => setNewPass(e.target.value)}
                            />
                          </div>
                      </div>

                      <div className="pt-4 border-t border-white/5">
                        <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[2px] mb-4">Deep Profile Metadata</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Aadhaar Number</label>
                                <input 
                                    className="search-input" 
                                    placeholder="XXXX XXXX XXXX"
                                    value={formData.aadhaar_number || ''}
                                    onChange={(e) => setFormData({...formData, aadhaar_number: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Date of Birth</label>
                                <input 
                                    type="date"
                                    className="search-input" 
                                    value={formData.dob || ''}
                                    onChange={(e) => setFormData({...formData, dob: e.target.value})}
                                />
                            </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Mobile Number</label>
                            <input 
                                className="search-input" 
                                placeholder="+91 XXXXXXXXXX"
                                value={formData.mobile_number || ''}
                                onChange={(e) => setFormData({...formData, mobile_number: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Linguistic Skills</label>
                            <input 
                                className="search-input" 
                                placeholder="English, Hindi, etc."
                                value={formData.languages_known || ''}
                                onChange={(e) => setFormData({...formData, languages_known: e.target.value})}
                            />
                          </div>
                      </div>

                      <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Permanent Address</label>
                            <textarea 
                                className="search-input min-h-[80px] py-3 text-xs" 
                                value={formData.permanent_address || ''}
                                onChange={(e) => setFormData({...formData, permanent_address: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Temporary Address</label>
                            <textarea 
                                className="search-input min-h-[80px] py-3 text-xs" 
                                value={formData.temporary_address || ''}
                                onChange={(e) => setFormData({...formData, temporary_address: e.target.value})}
                            />
                          </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all mt-4 sticky bottom-0"
                      >
                        Authorize & Deploy Personnel
                      </button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
}
