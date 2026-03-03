import { FastifyInstance } from "fastify";
import { authenticateRequest } from "../plugins/auth";
import { updateProfileSchema } from "@jobby/shared";

// In-memory store for demo purposes (replace with DB in production)
const profileStore: Record<string, { twitterUrl: string | null; updatedAt: string }> = {};

export const profileRoutes = async (app: FastifyInstance) => {
  app.get("/profile", async (request) => {
    const { userId, orgId } = await authenticateRequest(request);
    const key = `${orgId}:${userId}`;
    const stored = profileStore[key] ?? { twitterUrl: null, updatedAt: new Date().toISOString() };
    return { userId, orgId, ...stored };
  });

  app.patch("/profile", async (request) => {
    const { userId, orgId } = await authenticateRequest(request);
    const body = updateProfileSchema.parse(request.body);
    const key = `${orgId}:${userId}`;
    const now = new Date().toISOString();
    profileStore[key] = { twitterUrl: body.twitterUrl, updatedAt: now };
    return { userId, orgId, ...profileStore[key] };
  });
};
