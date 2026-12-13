# Breakline

Breakline is a free, open source designer for paintball and speedball field layouts.

- Draw layouts on a grid with any field size.
- Use an open library of standard and custom bunkers.
- Walk the field in 3D.
- Share layouts in a public gallery.
- Find blind spots and strong positions.

The project is also an experiment in agent-driven development. Agents triage issues, implement fixes and review pull requests, and a weekly agent swarm looks for improvements. A human approves every merge.

Status: early development (Phase 1, field editor). The editor saves layouts in your browser for now; accounts come later.

## Development

Requires Node 22 and pnpm (run `corepack enable` once).

```sh
pnpm install
pnpm dev        # web on :3000, API on :3001
pnpm test       # unit tests for every package
pnpm lint       # Biome lint and format check
```

Open http://localhost:3000 for the field editor. Drag bunkers from the left onto the field, and use Export to keep a copy of a layout as a JSON file.

### End-to-end tests (Linux or WSL)

On Windows, run these inside WSL and keep the repo in your Linux home (for example `~/code/breakline`), not under `/mnt/c`, which is much slower.

```sh
pnpm --filter @breakline/web exec playwright install --with-deps chromium   # once
pnpm --filter @breakline/web build
pnpm --filter @breakline/web test:e2e
```

`test:e2e` starts the built app on port 3100 and drives it in a headless Chromium.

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
