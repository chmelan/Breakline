# Breakline

Breakline is a free, open source designer for paintball and speedball field layouts.

- Draw layouts on a grid with any field size.
- Use an open library of standard and custom bunkers.
- Walk the field in 3D.
- Share layouts in a public gallery.
- Find blind spots and strong positions.

The project is also an experiment in agent-driven development. Agents triage issues, implement fixes and review pull requests, and a weekly agent swarm looks for improvements. A human approves every merge.

Status: early development (Phase 0, foundations).

## Development

Requires Node 22 and pnpm (run `corepack enable` once).

```sh
pnpm install
pnpm dev        # web on :3000, API on :3001
pnpm test       # unit tests for every package
pnpm lint       # Biome lint and format check
```

Run the whole stack in containers:

```sh
docker compose -f infra/docker/compose.yaml up --build
```

## Layout

- `apps/web`: Next.js front end (editor, 3D view, gallery)
- `apps/api`: Fastify API
- `packages/schema`: Zod schemas for layouts and bunkers, the single source of truth
- `packages/geometry`: snapping, mirroring and other pure geometry
- `infra/`: Docker, and later Helm charts and Argo CD
