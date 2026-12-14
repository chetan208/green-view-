import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AdminHomeOverview from "@/components/admin/sections/AdminHomeOverview";
import ERPSidebar from "./ERPSidebar";
import ERPHeader from "@/components/erp/ERPHeader";
import ERPOverview from "./ERPOverview";
import ERPModuleWrapper from "./ERPModuleWrapper";
import { modules, summaryStats, websiteModules } from "./types";
import { Menu, X } from "lucide-react";

export default function ERPDashboardContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [preselectedStudent, setPreselectedStudent] = useState<any>(null);

  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const limited = user?.accessLevel === "admin";
  const available = limited ? modules.filter(m => websiteModules.includes(m.id)) : modules;
  const requested = params.get("module");
  const activeModule = limited && !available.some(m => m.id === requested) ? null : requested;
  const setActiveModule = (id: string | null) => {
    const query = new URLSearchParams(params.toString());
    if (id) query.set("module", id);
    else query.delete("module");
    // Older browsers can serialize URLSearchParams but lack its size property.
    const search = query.toString();
    router.push(search ? "/erp?" + search : "/erp", { scroll: false });
  };

  const [sessions, setSessions] = useState<{id: string, year: string, isActive?: boolean}[]>([]);
  const [selectedSession, setSelectedSession] = useState("");

  useEffect(() => {
    // Fetch sessions from API
    const fetchSessions = async () => {
      try {
        const { erpApi } = await import('@/services/erpApi');
        const res = await erpApi.sessions.list();
        if (res.sessions && res.sessions.length > 0) {
          const formattedSessions = res.sessions.map((s: any) => ({
            id: s._id,
            year: s.year,
            isActive: s.isActive
          }));
          setSessions(formattedSessions);
          
          // Set active session by default
          const active = formattedSessions.find((s: any) => s.isActive);
          if (active) {
            setSelectedSession(active.year);
          } else {
            setSelectedSession(formattedSessions[0].year);
          }
        }
      } catch (error) {
        console.error("Failed to load sessions:", error);
      }
    };
    fetchSessions();
  }, []);

  const currentModule = modules.find(m => m.id === activeModule);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-[#F8FAFC]">
      <ERPHeader selectedSession={selectedSession} />
      <ERPSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        modules={available}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-20 lg:hidden transition-all duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 min-w-0 overflow-auto flex flex-col">
        <div className="lg:hidden sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-200/50 hover:bg-slate-100 transition active:scale-[0.95] cursor-pointer"
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Green View School</span>
            <span className="text-xs font-bold text-brand-green-dark mt-0.5">Control Center</span>
          </div>
        </div>

        <div className="flex-1">
          {activeModule === null && limited ? (
            <div className="p-5"><AdminHomeOverview /></div>
          ) : activeModule === null ? (
            <ERPOverview
              modules={available}
              summaryStats={summaryStats}
              setActiveModule={setActiveModule}
              selectedSession={selectedSession}
              setSelectedSession={setSelectedSession}
              sessions={sessions}
            />
          ) : (
            <ERPModuleWrapper
              activeModule={activeModule}
              currentModule={currentModule}
              setActiveModule={setActiveModule}
              selectedSession={selectedSession}
              preselectedStudent={preselectedStudent}
              setPreselectedStudent={setPreselectedStudent}
            />
          )}
        </div>
      </main>
    </div>
  );
}
