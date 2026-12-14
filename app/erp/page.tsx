'use client';

import React from "react";
import { ERPDashboardContent } from "@/erp";

export default function ERPPage() {
  return (
    <div className="pt-14">
      <React.Suspense fallback={null}><ERPDashboardContent /></React.Suspense>
    </div>
  );
}
