import Link from "next/link";
import { getDb } from "@/lib/db";

async function getDashboardStats() {
  try {
    const db = await getDb();
    const jobs = await db.listJobs();
    const applications = await db.listApplications();

    const stats = {
      total: jobs.length,
      ready: jobs.filter((j) => j.status === "ready").length,
      applied: applications.filter((a) => a.status === "submitted").length,
      interviewing: applications.filter((a) => a.status === "interviewing").length,
    };

    const recentJobs = jobs.slice(0, 5);
    return { stats, recentJobs };
  } catch {
    return {
      stats: { total: 0, ready: 0, applied: 0, interviewing: 0 },
      recentJobs: [],
    };
  }
}

const navLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/jobs/new", label: "Add Job" },
  { href: "/applications", label: "Applications" },
  { href: "/cv", label: "Master CV" },
];

const statusColorMap: Record<string, string> = {
  ingested: "bg-gray-100 text-gray-700",
  analyzing: "bg-blue-100 text-blue-700",
  analyzed: "bg-blue-100 text-blue-700",
  optimizing: "bg-purple-100 text-purple-700",
  ready: "bg-green-100 text-green-700",
  applied: "bg-indigo-100 text-indigo-700",
  rejected: "bg-red-100 text-red-700",
  offer: "bg-emerald-100 text-emerald-700",
};

export default async function DashboardPage() {
  const { stats, recentJobs } = await getDashboardStats();

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white lg:block">
        <div className="flex h-16 items-center border-b border-gray-200 px-6">
          <span className="text-lg font-bold text-indigo-600">AJCC</span>
        </div>
        <nav className="p-4">
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Dashboard</h1>
            <Link
              href="/jobs/new"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              + Add Job
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="px-4 py-6 sm:px-6 lg:px-8">
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Jobs tracked", value: stats.total },
                { label: "Ready to apply", value: stats.ready, highlight: true },
                { label: "Applied", value: stats.applied },
                { label: "Interviewing", value: stats.interviewing, highlight: true },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="mt-1 text-xs text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Recent jobs */}
            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Recent Jobs</h2>
                <Link href="/jobs" className="text-sm text-indigo-600 hover:text-indigo-700">
                  View all →
                </Link>
              </div>

              {recentJobs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
                  <p className="text-sm text-gray-500">No jobs yet.</p>
                  <Link
                    href="/jobs/new"
                    className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Add your first job →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentJobs.map((job) => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.id}`}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">{job.title}</p>
                        <p className="truncate text-sm text-gray-500">{job.company}</p>
                      </div>
                      <span
                        className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          statusColorMap[job.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-gray-200 bg-white lg:hidden">
          {[
            { href: "/", label: "Home" },
            { href: "/jobs/new", label: "Add Job" },
            { href: "/applications", label: "Track" },
            { href: "/cv", label: "CV" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-[56px] flex-1 flex-col items-center justify-center py-3 text-xs font-medium text-gray-500 transition-colors hover:text-gray-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
