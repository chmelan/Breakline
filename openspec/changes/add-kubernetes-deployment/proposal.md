# Proposal

## Why

Breakline builds container images on every merge but has nowhere to run them. Phase 0 of the roadmap ends with the app deployable to Kubernetes from git, so that later changes (by people or agents) reach staging without anyone running `kubectl` by hand.

## What Changes

- A Helm chart at `infra/helm/breakline` that runs the API and web app, with an optional Postgres for environments without a managed database.
- Per-environment values for local, staging and production.
- A script that creates a local k3d cluster, builds the images and installs the chart, so anyone can run the whole stack on a laptop.
- Argo CD application definitions that keep staging and production in sync with the chart in git. Staging syncs automatically; production syncs when a maintainer clicks Sync.
- Chart tests (helm-unittest) and manifest validation (kubeconform) in CI.

## Capabilities

### New Capabilities

- `deployment`: how Breakline's services are packaged, configured and kept healthy when deployed to Kubernetes.

### Modified Capabilities

None.

## Impact

- New: `infra/helm/`, `infra/k3d/`, `infra/argocd/`.
- `.github/workflows/ci.yml` gains a chart job.
- No application code changes. The production cluster itself (Oracle Cloud k3s) is set up in a later change.
