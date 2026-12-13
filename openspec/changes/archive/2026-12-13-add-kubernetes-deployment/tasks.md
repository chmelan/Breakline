# Tasks

## 1. Chart tests first

- [x] 1.1 Write helm-unittest suites for every chart scenario in `specs/deployment/spec.md`, named after the scenarios; run them against an empty chart and confirm they fail
- [x] 1.2 Write the Argo CD manifest check (kubeconform + assertions) for the two "Environments are deployed from git" scenarios; confirm it fails with no manifests

## 2. Helm chart

- [x] 2.1 Chart skeleton, helpers and values with required `image.tag`; verify with `helm lint` and the "Tag" tests passing
- [x] 2.2 API and web Deployments and Services with probes and hardened security context; verify the probe and security tests pass
- [x] 2.3 Optional Postgres StatefulSet, Service and Secret handling; verify the database tests pass
- [x] 2.4 Ingress by host; verify the ingress tests pass
- [x] 2.5 Values files for local, staging and production; verify every values file renders and passes kubeconform

## 3. Environments

- [x] 3.1 Argo CD AppProject and staging/production Applications; verify the Argo CD check passes
- [x] 3.2 `infra/k3d/up.sh` and `down.sh`; verify by running it and getting `{"status":"ok"}` from the API through the cluster

## 4. CI and docs

- [x] 4.1 Add a chart job to `ci.yml` running helm lint, helm-unittest and kubeconform; verify it passes on the PR
- [x] 4.2 `infra/README.md` explaining local cluster, environments and bootstrap; verify by following it on a fresh k3d cluster

## Workflow follow-up

- Archive this change with `/openspec-archive-change` after the PR merges.
