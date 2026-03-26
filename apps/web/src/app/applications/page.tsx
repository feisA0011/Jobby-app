import Link from "next/link";
import type { Application } from "@ajcc/core";
import { getDb } from "@/lib/db";

const statusConfig: Record<string, { label: string; color: string }> = {
  draft:        { label: "Draft",        color: "bg-gray-100 text-gray-700" },
  ready:        { label: "Ready",        color: "bg-blue-100 text-blue-700" },
  submitted:    { label: "Submitted",    color: "bg-indigo-100 text-indigo-700" },
  interviewing: { label: "Interviewing", color: "bg-purple-100 text-purple-700" },
  offered:      { label: "Offered!",     color: "bg-green-100 text-green-700" },
  rejected:     { label: "Rejected",     color: "bg-red-100 text-red-700" },
  withdrawn:    { label: "Withdrawn",    color: "bg-gray-100 text-gray-500" },
};

export default async function ApplicationsPage() {
  const db = await getDb();
  const applications = await db.listApplications();
  const jobs = await db.listJobs();

  const jobMap = new Map(jobs.map((j) => [j.id, j]));

  // Group by status (compatible with ES2022 target — Object.groupBy is ES2024)
  const byStatus: Partial<Record<string, typeof applications>> = {};
  for (const app of applications) {
    (byStatus[app.status] ??= []).push(app);
  }

  const pipeline = ["submitted", "interviewing", "offered", "rejected"] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
            <h1 className="text-xl font-bold text-gray-900">Applications CRM</h1>
          </div>
          <span className="text-sm text-gray-500">{applications.length} total</span>
        </div>
      </header>

      <main className="px-4 py-8 sm:px-6">
        {applications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-500">No applications yet.</p>
            <Link href="/jobs/new" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
              Add your first job →
            </Link>
          </div>
        ) : (
          <>
            {/* Kanban-style pipeline (horizontal on desktop, stacked on mobile) */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pipeline.map((status) => {
                const items = byStatus[status] ?? [];
                const config = statusConfig[status] ?? { label: status, color: "bg-gray-100 text-gray-700" };
                return (
                  <div key={status} className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 px-4 py-3">
                      <div className="flex items-center justify-between">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
                          {config.label}
                        </span>
                        <span className="text-xs text-gray-400">{items.length}</span>
                      </div>
                    </div>
                    <div className="space-y-2 p-3">
                      {items.length === 0 ? (
                        <p className="py-4 text-center text-xs text-gray-400">None</p>
                      ) : (
                        items.map((app: Application) => {
                          const job = jobMap.get(app.job_id);
                          return (
                            <div
                              key={app.id}
                              className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                            >
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {job?.title ?? "Unknown Role"}
                              </p>
                              <p className="text-xs text-gray-500 truncate">{job?.company ?? ""}</p>
                              {app.next_action && (
                                <p className="mt-1.5 text-xs text-indigo-600">
                                  → {app.next_action}
                                </p>
                              )}
                              {app.submitted_at && (
                                <p className="mt-1 text-xs text-gray-400">
                                  {new Date(app.submitted_at).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* All applications list */}
            <section className="mt-8">
              <h2 className="mb-4 text-base font-semibold text-gray-900">All Applications</h2>
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 hidden sm:table-cell">Company</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 hidden md:table-cell">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {applications.map((app) => {
                      const job = jobMap.get(app.job_id);
                      const config = statusConfig[app.status] ?? { label: app.status, color: "bg-gray-100 text-gray-700" };
                      return (
                        <tr key={app.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <Link href={`/jobs/${app.job_id}`} className="text-sm font-medium text-gray-900 hover:text-indigo-600">
                              {job?.title ?? "—"}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell">
                            {job?.company ?? "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
                              {config.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400 hidden md:table-cell">
                            {new Date(app.updated_at).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
