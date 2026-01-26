import { FastifyInstance } from "fastify";
import { authenticateRequest } from "../plugins/auth";

const demoJobs = [
  {
    id: "job-1",
    title: "Product Designer",
    company: "Copenhagen Cloud",
    location: "København",
    score: 92,
    tags: ["UX", "Figma", "Remote"]
  },
  {
    id: "job-2",
    title: "Full-stack Engineer",
    company: "Nordic Orbital",
    location: "Aarhus",
    score: 87,
    tags: ["TypeScript", "Postgres", "n8n"]
  }
];

export const jobsRoutes = async (app: FastifyInstance) => {
  app.get("/jobs/matches", async (request) => {
    const { orgId } = await authenticateRequest(request);
    return demoJobs.map((job) => ({ ...job, orgId }));
  });

  app.post("/jobs/:jobId/apply-list", async (request) => {
    const { orgId, userId } = await authenticateRequest(request);
    const { jobId } = request.params as { jobId: string };
    return {
      id: `apply-${jobId}-${userId}`,
      jobId,
      orgId,
      createdAt: new Date().toISOString()
    };
  });
};
