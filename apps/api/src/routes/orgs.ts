import { FastifyInstance } from "fastify";
import { authenticateRequest } from "../plugins/auth";

export const orgRoutes = async (app: FastifyInstance) => {
  app.get("/orgs/active", async (request) => {
    const { orgId } = await authenticateRequest(request);
    return { orgId };
  });
};
