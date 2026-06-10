"use client";

import { useEffect, useState } from "react";
import { api, Employee, AttendanceRecord } from "@/lib/api";
import { CheckCircle, XCircle, Info, ScanFace, Calendar, ClipboardCheck, ArrowRight, Table } from "lucide-react";
import AuthErrorBanner from "@/components/AuthErrorBanner";

export default function AttendancePage() {
  const [me, setMe] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [marking, setMarking] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profile, allEmployees] = await Promise.all([
        api.getProfile(),
        api.getEmployees()
      ]);
      setMe(profile);
      setEmployees(allEmployees);
      
      const attendanceHistory = await api.getMyAttendance();
      setHistory(attendanceHistory);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (empId: number, status: "present" | "absent") => {
    setMarking(empId);
    setErrorMsg(null);
    try {
      await api.markAttendance(empId, status, selectedDate);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setMarking(null);
    }
  };

  const isHr = me?.is_hr || me?.email === "admin@smarthr.io";

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
            <ScanFace size={24} />
          </div>
          <div>
            <h1 className="page-title text-white">Institutional Attendance Log</h1>
            <p className="page-subtitle">Daily check-in and attendance history for all personnel.</p>
          </div>
        </div>
      </div>

      <div className="content-wrapper">
        <AuthErrorBanner message={errorMsg} />

        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
            <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
            <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Accessing Biometric Records...</span>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-10">
            {/* HR Actions: Marking Section */}
            {isHr && (
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="glass-card p-8 bg-indigo-600/[0.02] border-indigo-500/10">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xs font-black text-white uppercase tracking-[4px] flex items-center gap-3">
                      <ClipboardCheck size={18} className="text-indigo-400" />
                      Daily Personnel Check-In
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-black/20 border border-white/5 rounded-xl">
                        <Calendar size={14} className="text-indigo-400" />
                        <input 
                          type="date"
                          className="bg-transparent border-none text-[10px] font-black text-white uppercase focus:outline-none w-32"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                        />
                      </div>
                      <div className="text-[9px] font-black text-slate-500 bg-white/5 px-2 py-1 rounded border border-white/5">
                        HR AUTHORIZED
                      </div>
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className="text-[10px] uppercase font-black tracking-widest text-slate-500 pb-4 text-left">Employee</th>
                          <th className="text-[10px] uppercase font-black tracking-widest text-slate-500 pb-4 text-center">Status Control</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {employees.map(emp => (
                          <tr key={emp.id} className="group hover:bg-white/[0.01]">
                            <td className="py-4">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-xs font-black text-indigo-400">
                                  {emp.name[0]}
                                </div>
                                <div>
                                  <div className="text-sm font-black text-white uppercase tracking-tight">{emp.name}</div>
                                  <div className="text-[10px] font-bold text-slate-500 italic mt-0.5">{emp.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4">
                              <div className="flex items-center justify-center gap-3">
                                <button 
                                  onClick={() => handleMarkAttendance(emp.id, 'present')}
                                  disabled={marking === emp.id}
                                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                    emp.is_absent ? 'bg-white/5 text-slate-500 hover:bg-indigo-600/10 hover:text-indigo-400' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 ring-4 ring-emerald-500/10'
                                  }`}
                                >
                                  {marking === emp.id ? '...' : <CheckCircle size={14} />} Present
                                </button>
                                <button 
                                  onClick={() => handleMarkAttendance(emp.id, 'absent')}
                                  disabled={marking === emp.id}
                                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                    !emp.is_absent ? 'bg-white/5 text-slate-500 hover:bg-red-600/10 hover:text-red-400' : 'bg-red-600 text-white shadow-lg shadow-red-500/20 ring-4 ring-red-500/10'
                                  }`}
                                >
                                  {marking === emp.id ? '...' : <XCircle size={14} />} Absent
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* My History Section (Always Visible) */}
            <div className={`${isHr ? 'lg:col-span-4' : 'lg:col-span-12'} flex flex-col gap-6`}>
              <div className="glass-card p-8 bg-white/[0.01]">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xs font-black text-white uppercase tracking-[4px] flex items-center gap-3">
                    <Calendar size={18} className="text-blue-400" />
                    Personal Work History
                  </h3>
                  <div className="text-[10px] font-black text-emerald-500 animate-pulse">
                    LIVE SYNC
                  </div>
                </div>

                <div className="space-y-3">
                  {history.length === 0 ? (
                    <div className="p-10 border border-dashed border-white/5 rounded-2xl text-center">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">No Records Found</div>
                      <p className="text-[9px] text-slate-600 font-medium italic">Commence work to initiate history logging.</p>
                    </div>
                  ) : (
                    history.map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={`w-1.5 h-10 rounded-full ${record.status === 'present' ? 'bg-emerald-500/50' : 'bg-red-500/50'}`} />
                          <div>
                            <div className="text-xs font-black text-white tracking-widest">
                              {new Date(record.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </div>
                            <div className="text-[9px] font-bold text-slate-500 mt-1 uppercase">Logged System check-in</div>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${
                          record.status === 'present' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
                        }`}>
                          {record.status}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                {history.length > 5 && (
                  <button className="w-full mt-6 py-3 rounded-xl border border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 hover:bg-white/5 transition-all">
                    Load Full Historical Log
                  </button>
                )}
              </div>

              <div className="p-8 rounded-3xl bg-indigo-600/5 border border-indigo-600/20 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <Table size={16} className="text-indigo-400" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Analytical Summary</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <div className="text-xl font-black text-white">{history.filter(h => h.status === 'present').length}</div>
                    <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Days Present</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <div className="text-xl font-black text-white">{history.filter(h => h.status === 'absent').length}</div>
                    <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Days Absent</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
