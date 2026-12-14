'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LogOut,
  UserCog,
  ArrowLeft,
  CheckCircle2,
  X
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ERPHeader() {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const { user: authUser, logout } = useAuth();
  
  const user = {
    name: authUser?.name || "Staff Member",
    role: authUser?.staffProfile?.post || authUser?.accessLevel || "Staff",
    photoUrl: authUser?.photoUrl
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-[60] w-full bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-200/80">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Left Side: Back button and Branding */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={() => router.push("/admin")}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 transition-all duration-200 cursor-pointer border-0 text-slate-600 shadow-sm"
            title="Back to Admin"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
          </button>

          <div 
            className="flex items-center gap-3 shrink-0 cursor-pointer group" 
            onClick={() => router.push("/erp")}
          >
            <div className="w-11 h-11 relative shrink-0 bg-white rounded-xl shadow-sm border border-slate-100 p-1 transition-transform duration-300 group-hover:scale-105">
              <img
                src="/images/logo.png"
                alt="Green View Logo"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            <div className="hidden sm:flex flex-col justify-center">
              <span className="font-bold text-slate-800 text-base leading-none tracking-tight">
                 Green View ERP
              </span>
              <span className="text-[9px] text-emerald-600 font-bold tracking-widest uppercase mt-1 leading-none">
                Management System
              </span>
            </div>
          </div>
        </div>

        {/* Middle: Academic Session */}
        <div className="hidden md:flex items-center gap-2 bg-emerald-50/80 border border-emerald-100/80 rounded-full px-3.5 py-1.5 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.4)]" />
          <span className="text-emerald-700 text-[10px] font-bold uppercase tracking-wider">Session 2025-26</span>
        </div>

        {/* Right Side: Notifications and Profile */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Notifications */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-9 h-9 rounded-full flex items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200 text-slate-600 shadow-sm"
            >
              <Bell size={16} />
              {/* Optional: Add a red dot for unread notifications */}
              <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_0_2px_#fff]"></span>
            </button>
            
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 overflow-hidden z-20 text-slate-800">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                    <span className="text-xs font-bold text-slate-700">Notifications</span>
                    <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="p-2 max-h-64 overflow-y-auto">
                    <div className="p-3 mb-1 rounded-xl bg-emerald-50/50 border border-emerald-100/50 flex gap-3 items-start hover:bg-emerald-50 transition-colors cursor-pointer">
                      <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-emerald-800">System Active</p>
                        <p className="text-[11px] text-emerald-600/80 leading-snug mt-0.5 font-medium">All ERP modules are running smoothly.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer border border-slate-200 text-slate-700 shadow-sm"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-[11px] overflow-hidden shrink-0 shadow-inner">
                {user.photoUrl ? (
                  <img src={user.photoUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="hidden sm:block text-[12px] font-bold max-w-[90px] truncate text-slate-700">
                {user.name}
              </span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 overflow-hidden z-20">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/80">
                    <p className="text-[13px] font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 capitalize">{user.role}</p>
                  </div>
                  <div className="py-1.5 px-1.5">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        router.push("/erp?module=profile");
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-emerald-600 transition-colors cursor-pointer border-0 bg-transparent"
                    >
                      <UserCog size={16} /> My Profile
                    </button>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer border-0 bg-transparent mt-0.5"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
