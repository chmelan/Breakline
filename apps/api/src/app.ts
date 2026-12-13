import { Layout } from "@breakline/schema";
import Fastify, { type FastifyServerOptions } from "fastify";

export const buildApp = (opts: FastifyServerOptions = {}) => {
  const app = Fastify(opts);

  app.get("/healthz", async () => ({ status: "ok" }));

  app.post("/v1/layouts/validate", async (req, reply) => {
    const result = Layout.safeParse(req.body);
    if (result.success) return { valid: true, layout: result.data };
    return reply.code(422).send({
      valid: false,
      issues: result.error.issues.map((i) => ({ path: i.path, message: i.message })),
    });
  });

  return app;
};
