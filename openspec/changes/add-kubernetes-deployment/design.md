# Design

## Context

Images `ghcr.io/chmelan/breakline-api` and `-web` are built by CI and run as distroless non-root (uid 65532). The API listens on 3001 and serves `/healthz`; the web app (Next.js standalone) listens on 3000. Production will be a single k3s node on Oracle Cloud's free tier (2 ARM cores, 12 GB), so the footprint must stay small. k3s ships Traefik as its ingress controller.

## Goals / Non-Goals

**Goals:**
- One chart that renders the same way in every environment, differing only by values files.
- Everything testable without a cluster, in CI, in seconds.

**Non-Goals:**
- Creating the Oracle Cloud cluster, DNS and TLS certificates (next change).
- Automatic image tag bumps for staging (next change; for now the tag is set in the staging values file).
- Horizontal autoscaling.

## Decisions

- **One umbrella chart, not one per service.** Both services always ship together and share values such as the image tag. Alternative: a chart per service plus an umbrella; more files for no gain at this size.
- **Our own minimal Postgres StatefulSet, off by default in production.** The common Bitnami chart moved its images behind a paid catalogue in 2025, and a 30-line StatefulSet using the official `postgres` image is easy to read. Production is expected to use the same StatefulSet at first (free tier), with backups added later. Alternative: CloudNativePG operator; better operations, but heavy for one small node.
- **Ingress by host, not path.** `api.<host>` avoids path-rewrite middleware, which differs between ingress controllers.
- **Image tag is required.** `latest` or a moving `main` tag makes rollbacks guesswork; `required` makes a missing tag a render error.
- **Writable paths via emptyDir.** The root filesystem is read-only; the web app gets an `emptyDir` at its Next.js cache directory and both apps get one at `/tmp`.
- **helm-unittest for chart tests, kubeconform for schema validation.** helm-unittest is the standard way to assert on rendered templates in YAML. kubeconform validates against Kubernetes and CRD schemas, which catches typos helm lint misses.
- **Argo CD app-of-apps is deferred.** Two Application manifests plus one AppProject are applied once by hand during cluster bootstrap.

### Test seams

| Seam | Catches |
| --- | --- |
| `helm template` output, asserted by helm-unittest suites in `infra/helm/breakline/tests/` | Probes, security context, image tags, optional database, ingress rules, required-value errors |
| `kubeconform` over rendered chart and `infra/argocd/*.yaml` | Invalid fields, wrong API versions, malformed Argo CD Applications |
| `infra/k3d/up.sh` then `curl` on `/healthz` | The chart actually starts on a real cluster (manual, not in CI) |

The Argo CD scenarios are checked by `infra/argocd/check.sh`, which validates the manifests with kubeconform and asserts the sync settings with yq, because those files are plain manifests rather than chart templates.

## Risks / Trade-offs

- [Single node, single replica] → A node restart means a short outage. Acceptable for a hobby project; replicas can rise later.
- [Database in-cluster on the free VM] → Data loss if the volume is lost. Mitigation: a backup CronJob in a later change, before real users arrive.
- [Staging tag set by hand] → Staging lags main until the tag-bump workflow lands.

## Migration Plan

Nothing is deployed yet. Rollback of any future release is `git revert` of the values change; Argo CD syncs the previous state.
