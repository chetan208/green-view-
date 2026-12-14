import React, { useState, useEffect } from "react";
import { ModuleType } from "./types";
import { LucideIcon, RefreshCw, GraduationCap, Users, CreditCard, Banknote, ClipboardList, Calendar } from "lucide-react";
import { erpApi, admissionsApi } from "@/services/erpApi";
import { useAuth } from "@/hooks/useAuth";

interface ERPOverviewProps {
  modules: ModuleType[];
  summaryStats: {
    label: string;
    value: string;
    color: string;
    icon: LucideIcon;
  }[];
  setActiveModule: (id: string) => void;
  selectedSession: string;
  setSelectedSession: (session: string) => void;
  sessions: any[];
}

export default function ERPOverview({
  modules,
  summaryStats: initialStats,
  setActiveModule,
  selectedSession,
  setSelectedSession,
  sessions,
}: ERPOverviewProps) {
  const [stats, setStats] = useState<{label: string, value: string, color: string, icon: LucideIcon}[]>(initialStats || []);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  
  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      // Primary: Single fast aggregated database query
      const res = await erpApi.dashboard.stats(selectedSession);
      if (res && res.success && res.stats) {
        const {
          totalStudents = 0,
          teachingStaff = 0,
          pendingFeeStudentsCount = 0,
          totalCollection = 0,
          pendingAdmissions = 0,
          activeSession = selectedSession
        } = res.stats;

        setStats([
          { label: "Total Students", value: Number(totalStudents).toLocaleString('en-IN'), color: "#166534", icon: GraduationCap },
          { label: "Teaching Staff", value: Number(teachingStaff).toLocaleString('en-IN'), color: "#166534", icon: Users },
          { label: "Pending Fees (Students)", value: Number(pendingFeeStudentsCount).toLocaleString('en-IN'), color: "#166534", icon: CreditCard },
          { label: "Total Collection", value: `₹${Number(totalCollection).toLocaleString('en-IN')}`, color: "#166534", icon: Banknote },
          { label: "Pending Admissions", value: Number(pendingAdmissions).toLocaleString('en-IN'), color: "#166534", icon: ClipboardList },
          { label: "Active Session", value: activeSession || selectedSession || "—", color: "#166534", icon: Calendar },
        ]);
        return;
      }

      // Fallback: Individual API calls with correct field mapping
      const [studentsRes, teachersRes, feesRes, admissionsRes] = await Promise.allSettled([
        erpApi.students.list({ limit: 1, session: selectedSession }),
        erpApi.teachers.list({ limit: 1 }),
        erpApi.fees.stats(selectedSession),
        admissionsApi.stats()
      ]);

      const studentsCount = studentsRes.status === 'fulfilled' ? (studentsRes.value.total ?? studentsRes.value.pagination?.total ?? 0) : 0;
      const teachersCount = teachersRes.status === 'fulfilled' ? (teachersRes.value.total ?? teachersRes.value.pagination?.total ?? 0) : 0;
      const feesData = feesRes.status === 'fulfilled' ? feesRes.value : {};
      const pendingFees = feesData.pendingCount ?? ((feesData.currentPendingCount || 0) + (feesData.prevPendingCount || 0));
      const totalCollection = feesData.totalCollected ?? 0;
      const admissionsData = admissionsRes.status === 'fulfilled' ? admissionsRes.value : {};
      const pendingAdmissions = admissionsData.pendingCount ?? admissionsData.stats?.pending ?? 0;

      setStats([
        { label: "Total Students", value: Number(studentsCount).toLocaleString('en-IN'), color: "#166534", icon: GraduationCap },
        { label: "Teaching Staff", value: Number(teachersCount).toLocaleString('en-IN'), color: "#166534", icon: Users },
        { label: "Pending Fees (Students)", value: Number(pendingFees).toLocaleString('en-IN'), color: "#166534", icon: CreditCard },
        { label: "Total Collection", value: `₹${Number(totalCollection).toLocaleString('en-IN')}`, color: "#166534", icon: Banknote },
        { label: "Pending Admissions", value: Number(pendingAdmissions).toLocaleString('en-IN'), color: "#166534", icon: ClipboardList },
        { label: "Active Session", value: selectedSession || "—", color: "#166534", icon: Calendar },
      ]);
    } catch (err) {
      console.error("Failed to fetch dashboard stats", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [selectedSession]);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/50 rounded-3xl p-6 sm:p-8 text-slate-900 shadow-sm relative overflow-hidden">
        
        <div className="space-y-1.5 relative z-10">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Dashboard Overview</span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
            Welcome, {user ? user.name.split(" ")[0] : "Admin"}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Green View School Management System
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 relative z-10 self-start sm:self-center">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-2xl">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Active Session:</span>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer border-0"
            >
              {sessions.map((s) => (
                <option key={s.id || s.year} value={s.year} className="text-slate-800 bg-white font-semibold">{s.year}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchDashboardStats}
            disabled={loading}
            className="w-9 h-9 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-95 border border-slate-200/60 flex items-center justify-center text-slate-600 transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {stats.map(({ label, value, color, icon: Icon }, idx) => (
          <div
            key={label}
            className="bg-white rounded-3xl border border-slate-200/50 p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition duration-200"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: `${color}12` }}
            >
              <Icon size={20} style={{ color }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none truncate">
                {loading ? (
                  <span className="inline-block w-8 h-6 bg-slate-100 animate-pulse rounded-md" />
                ) : (
                  value
                )}
              </p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5 leading-none">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Module Grid by Groups */}
      <div className="space-y-12">
        {(() => {
          const GROUPS = [
            {
              name: "CORE ADMINISTRATION",
              desc: "Manage day-to-day school operations and finances",
              items: ["students", "fees", "transport", "staff"]
            },
            {
              name: "ACADEMICS & ADMISSIONS",
              desc: "Handle student lifecycle, records, and curriculum",
              items: ["admissions", "academics", "calendar", "papers", "toppers"]
            },
            {
              name: "COMMUNICATION",
              desc: "Manage public inquiries and school announcements",
              items: ["contact", "notices"]
            },
            {
              name: "WEBSITE CONTENT",
              desc: "Control the public-facing website media",
              items: ["website", "media", "hero-images"]
            }
          ];

          return GROUPS.map(group => {
            const groupModules = group.items.map(id => modules.find(m => m.id === id)).filter(Boolean) as ModuleType[];
            if (groupModules.length === 0) return null;

            return (
              <div key={group.name} className="space-y-5">
                <div className="flex flex-col border-b border-slate-200/60 pb-3">
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">{group.name}</h2>
                  <p className="text-xs font-semibold text-slate-400 mt-0.5">{group.desc}</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {groupModules.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <button
                        key={mod.id}
                        onClick={() => setActiveModule(mod.id)}
                        className="group text-left bg-white border border-slate-200/60 hover:border-emerald-300 hover:shadow-[0_8px_30px_rgb(16,185,129,0.12)] cursor-pointer active:scale-[0.98] rounded-[1.25rem] p-5 shadow-sm transition-all duration-300 flex flex-col justify-between h-40"
                      >
                        <div className="flex items-start justify-between w-full">
                          <div
                            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:shadow-sm"
                            style={{ background: mod.bg }}
                          >
                            <Icon size={20} style={{ color: mod.color }} />
                          </div>
                          <div className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:bg-emerald-50 group-hover:border-emerald-100 transition-colors">
                            <span className="text-slate-400 group-hover:text-emerald-600 transition-colors">→</span>
                          </div>
                        </div>
                        
                        <div className="space-y-1 mt-4">
                          <h3 className="text-[13px] font-extrabold text-slate-800 group-hover:text-emerald-700 transition-colors leading-tight">
                            {mod.label}
                          </h3>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-2 font-medium">
                            {mod.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}
