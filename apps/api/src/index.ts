import Fastify from "fastify";
import cors from "@fastify/cors";
import { jobsRoutes } from "./routes/jobs";
import { orgRoutes } from "./routes/orgs";
import { profileRoutes } from "./routes/profiles";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: true,
  credentials: true
});

await app.register(jobsRoutes);
await app.register(orgRoutes);
await app.register(profileRoutes);

const port = Number(process.env.PORT ?? 4000);
app.listen({ port, host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
