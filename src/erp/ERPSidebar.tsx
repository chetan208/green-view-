import React, { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, LayoutDashboard } from "lucide-react";
import { ModuleType } from "./types";

import { useAuth } from "@/hooks/useAuth";

interface ERPSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeModule: string | null;
  setActiveModule: (module: string | null) => void;
  modules: ModuleType[];
}

const GROUPS = [
  {
    name: "ADMINISTRATION",
    items: ["students", "fees", "transport", "staff"]
  },
  {
    name: "ACADEMICS",
    items: ["admissions", "academics", "calendar", "papers", "toppers"]
  },
  {
    name: "FRONT DESK",
    items: ["contact", "notices"]
  },
  {
    name: "PORTAL CMS",
    items: ["website", "media", "hero-images"]
  }
];

export default function ERPSidebar({
  sidebarOpen,
  setSidebarOpen,
  activeModule,
  setActiveModule,
  modules,
}: ERPSidebarProps) {
  const { user: authUser } = useAuth();
  const user = {
    name: authUser?.name || "Staff Member",
    role: authUser?.staffProfile?.post || authUser?.accessLevel || "Staff"
  };

  // Keep track of which groups are expanded
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "ADMINISTRATION": true,
    "ACADEMICS": false,
    "FRONT DESK": false,
    "PORTAL CMS": false,
  });

  // Automatically expand the group that contains the active module
  useEffect(() => {
    if (activeModule) {
      const parentGroup = GROUPS.find(g => g.items.includes(activeModule));
      if (parentGroup && !expandedGroups[parentGroup.name]) {
        setExpandedGroups(prev => ({ ...prev, [parentGroup.name]: true }));
      }
    }
  }, [activeModule]);

  const toggleGroup = (groupName: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  return (
    <aside className={`
      fixed top-14 bottom-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200
      lg:relative lg:top-0 lg:h-full lg:translate-x-0
      ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
    `}>
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Navigation</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-3">
        <div className="px-1 mb-1">
          <button
            onClick={() => { setActiveModule(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all border cursor-pointer text-left ${
              activeModule === null
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm"
                : "text-slate-600 border-transparent hover:bg-slate-50 hover:text-emerald-700"
            }`}
          >
            <LayoutDashboard size={16} className={`shrink-0 ${activeModule === null ? "text-emerald-600" : "text-slate-400"}`} />
            <span className="flex-1 truncate">Dashboard Overview</span>
          </button>
        </div>

        {GROUPS.map(group => {
          const groupModules = group.items.map(id => modules.find(m => m.id === id)).filter(Boolean) as ModuleType[];
          if (groupModules.length === 0) return null;
          
          const isExpanded = expandedGroups[group.name];

          return (
            <div key={group.name} className="space-y-1.5 px-1">
              <button
                onClick={() => toggleGroup(group.name)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer border-0 transition-all group text-left ${
                  isExpanded ? "bg-slate-100/70" : "bg-transparent hover:bg-slate-50"
                }`}
              >
                <span className={`text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  isExpanded ? "text-slate-800" : "text-slate-500 group-hover:text-slate-700"
                }`}>
                  {group.name}
                </span>
                <ChevronDown 
                  size={16} 
                  className={`transition-transform duration-300 ${
                    isExpanded ? "rotate-180 text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                  }`} 
                />
              </button>
              
              <div 
                className={`space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                  isExpanded ? "max-h-[800px] opacity-100 pt-1" : "max-h-0 opacity-0"
                }`}
              >
                {groupModules.map((mod) => {
                  const Icon = mod.icon;
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      onClick={() => { setActiveModule(mod.id); setSidebarOpen(false); }}
                      className={`w-full flex items-center gap-3 pl-4 pr-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all border cursor-pointer text-left ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm"
                          : "text-slate-600 border-transparent hover:bg-slate-50 hover:text-emerald-700"
                      }`}
                    >
                      <Icon size={16} className={`shrink-0 ${isActive ? "text-emerald-600" : "text-slate-400"}`} />
                      <span className="flex-1 truncate">{mod.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-100 bg-slate-50">
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Logged in as</p>
        <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
        <p className="text-[11px] text-emerald-600 font-semibold">{user.role}</p>
      </div>
    </aside>
  );
}
