import { FastifyRequest } from "fastify";
import { clerkClient, verifyToken } from "@clerk/clerk-sdk-node";

const clerkSecretKey = process.env.CLERK_SECRET_KEY ?? "";

export type AuthContext = {
  userId: string;
  orgId: string;
  sessionClaims: Record<string, unknown>;
};

export const authenticateRequest = async (request: FastifyRequest): Promise<AuthContext> => {
  const authHeader = request.headers.authorization;
  if (!authHeader) {
    throw new Error("Missing authorization header");
  }

  const token = authHeader.replace("Bearer ", "");
  const { payload } = await verifyToken(token, {
    secretKey: clerkSecretKey
  });

  const userId = payload.sub as string;
  const orgId = (payload.org_id as string) ?? "";

  if (!orgId) {
    throw new Error("Missing org_id in token");
  }

  const membership = await clerkClient.organizations.getOrganizationMembership({
    organizationId: orgId,
    userId
  });

  if (!membership) {
    throw new Error("User is not a member of org");
  }

  return {
    userId,
    orgId,
    sessionClaims: payload
  };
};
