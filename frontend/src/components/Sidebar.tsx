"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { 
  ShieldCheck, LayoutGrid, Users, TrendingUp, GitMerge, Lock, LogOut, Settings, 
  FileText, CheckCircle, Flame, DollarSign, GraduationCap, Handshake, User, ClipboardCheck,
  MessageSquare
} from "lucide-react";

import { useEffect, useState } from "react";
import { api, Employee } from "@/lib/api";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<Employee | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await api.getProfile();
        setUser(profile);
      } catch (err) {
        console.error("Failed to fetch profile in sidebar", err);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const allNavItems = [
    { href: "/messages", icon: <FileText size={20} />, label: "Messages", hrOnly: false },
    { href: "/feedback", icon: <MessageSquare size={20} />, label: "Feedback Corner", hrOnly: false },
    { href: "/", icon: <LayoutGrid size={20} />, label: "Dashboard", hrOnly: true },
    { href: "/employees", icon: <Users size={20} />, label: "Employees", hrOnly: true },
    { href: "/attendance", icon: <CheckCircle size={20} />, label: "Attendance", hrOnly: false },
    { href: "/performance", icon: <TrendingUp size={20} />, label: "Performance Intelligence", hrOnly: false },
    { href: "/leave", icon: <FileText size={20} />, label: "Leave Requests", hrOnly: false },
    { href: "/approvals", icon: <ClipboardCheck size={20} />, label: "Approvals", hrOnly: false },
    { href: "/burnout", icon: <Flame size={20} />, label: "Burnout Analysis", hrOnly: true },
    { href: "/salary", icon: <DollarSign size={20} />, label: "Salary Insights", hrOnly: true },
    { href: "/learning", icon: <GraduationCap size={20} />, label: "Learning Path", hrOnly: false, conditional: true },
    { href: "/mentors", icon: <Handshake size={20} />, label: "Mentors", hrOnly: false, conditional: true },
    { href: "/resume", icon: <FileText size={20} />, label: "Resume Analysis", hrOnly: true },
    { href: "/tasks", icon: <CheckCircle size={20} />, label: "My Tasks", hrOnly: false },
    { href: "/hr-portal", icon: <Settings size={20} />, label: "HR Admin Portal", hrOnly: true },
    { href: "/profile", icon: <User size={20} />, label: "My Profile", hrOnly: false },
    { href: "/password", icon: <Lock size={20} />, label: "Security", hrOnly: false },
  ];

  // Filter items based on user role and conditions
  const navItems = allNavItems.filter(item => {
    // HR can see everything
    if (user?.is_hr || user?.email === "admin@smarthr.io") return true;

    // Logic for regular employees
    if (item.hrOnly) return false;
    
    if (item.conditional) {
      if (item.href === "/learning") return !!user?.learning_path;
      if (item.href === "/mentors") return !!user?.mentor_id;
    }

    return true;
  });

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-icon">
          <ShieldCheck size={24} />
        </div>
        <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: "16px", lineHeight: '1.1' }}>Smart Employee</div>
          <div style={{ color: "var(--text-sidebar)", fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px" }}>
            Management
          </div>
        </div>
      </div>

      <nav className="sidebar-nav" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 200px)' }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "20px 30px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <button 
          onClick={handleLogout}
          className="nav-item"
          style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: "12px 0", textAlign: 'left' }}
        >
          <LogOut size={20} />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
}
