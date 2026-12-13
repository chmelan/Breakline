# Infrastructure

Everything needed to run Breakline on Kubernetes. This folder is human-owned: agents don't change it from issues.

| Path | What it is |
| --- | --- |
| `docker/compose.yaml` | Run the stack with Docker Compose, no Kubernetes |
| `helm/breakline/` | Helm chart: API, web app, optional Postgres, ingress |
| `helm/breakline/tests/` | Chart tests (helm-unittest), one suite per requirement |
| `helm/envs/` | Values for `local`, `staging` and `prod` |
| `k3d/` | Scripts to create and delete a local cluster |
| `argocd/` | Argo CD project and the staging and production applications |

## Run it locally on Kubernetes

Install [Docker](https://docs.docker.com/get-docker/), [k3d](https://k3d.io), [kubectl](https://kubernetes.io/docs/tasks/tools/) and [Helm](https://helm.sh/docs/intro/install/). Then:

```sh
infra/k3d/up.sh      # create the cluster, build images, install the chart
infra/k3d/down.sh    # delete it all, including the database
```

The site is at http://breakline.localhost:8080 and the API at http://api.breakline.localhost:8080/healthz. Run `up.sh` again after code changes.

## Test the chart

```sh
helm plugin install https://github.com/helm-unittest/helm-unittest --version v1.3.0   # once
helm unittest infra/helm/breakline
helm lint infra/helm/breakline -f infra/helm/envs/local.yaml
infra/argocd/check.sh   # needs yq
```

CI runs the same checks plus kubeconform schema validation on every PR.

## Environments

- **Staging** follows `main`. Argo CD syncs it automatically and undoes manual changes in the cluster.
- **Production** uses the same chart with `envs/prod.yaml`. Argo CD shows when it is out of date, and a maintainer clicks Sync to release.
- To release, set `image.tag` in the values file to the CI image tag (`sha-<commit>`) and merge.

## Bootstrapping a cluster (once)

These steps run against the real cluster, so they are done by hand, not by CI.

1. Install Argo CD: `kubectl create namespace argocd && kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.6/manifests/install.yaml`
2. While the repo is private, give Argo CD read access to it ([private repositories](https://argo-cd.readthedocs.io/en/stable/user-guide/private-repositories/)), and give the cluster a pull secret for GHCR, or make the repo and its packages public.
3. Create the database password secret in each namespace, for example: `kubectl -n breakline-staging create secret generic breakline-postgres --from-literal=password="$(openssl rand -base64 24)"`
4. Apply the project and applications: `kubectl apply -f infra/argocd/`

Not covered yet: creating the Oracle Cloud k3s node, DNS, cert-manager for TLS, database backups and automatic tag bumps. Those come in the next change.
