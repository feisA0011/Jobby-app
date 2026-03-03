import React, { useState } from "react";
import { DashboardPage } from "./pages/Dashboard.js";
import { JobIngestPage } from "./pages/JobIngest.js";
import { ApplicationsPage } from "./pages/Applications.js";

export type Page = "dashboard" | "jobs" | "applications";

interface NavItem {
  page: Page;
  label: string;
}

const navItems: NavItem[] = [
  { page: "dashboard", label: "Dashboard" },
  { page: "jobs", label: "Add Job" },
  { page: "applications", label: "Applications" },
];

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage onNavigate={setCurrentPage} />;
      case "jobs":
        return <JobIngestPage onNavigate={setCurrentPage} />;
      case "applications":
        return <ApplicationsPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r border-gray-200 bg-white">
        <div className="flex h-14 items-center border-b border-gray-200 px-5">
          <span className="text-base font-bold text-indigo-600">AJCC</span>
          <span className="ml-2 text-xs text-gray-400">Desktop</span>
        </div>
        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.page}>
                <button
                  onClick={() => setCurrentPage(item.page)}
                  className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    currentPage === item.page
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-gray-100 p-3">
          <p className="text-xs text-gray-400">Local-first · No data leaves your machine</p>
        </div>
      </aside>

      {/* Content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {renderPage()}
      </main>
    </div>
  );
}
