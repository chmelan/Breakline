#!/usr/bin/env bash
# Creates a local k3d cluster, builds both images, and installs the chart.
# Needs: docker, k3d, kubectl, helm. Re-run it any time to rebuild and redeploy.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"
CLUSTER="${CLUSTER:-breakline}"
PORT="${PORT:-8080}"
cd "$ROOT"

if ! k3d cluster list "$CLUSTER" >/dev/null 2>&1; then
  k3d cluster create "$CLUSTER" --agents 0 -p "${PORT}:80@loadbalancer" --wait
fi

for svc in api web; do
  docker build -f "apps/$svc/Dockerfile" -t "breakline.local/breakline-$svc:dev" .
  k3d image import -c "$CLUSTER" "breakline.local/breakline-$svc:dev"
done

helm upgrade --install breakline infra/helm/breakline \
  --namespace breakline --create-namespace \
  -f infra/helm/envs/local.yaml \
  --wait --timeout 3m
# Pods keep the old image when the tag ("dev") doesn't change, so restart them.
kubectl -n breakline rollout restart deployment
kubectl -n breakline rollout status deployment --timeout 2m

echo
echo "Web: http://breakline.localhost:${PORT}"
echo "API: http://api.breakline.localhost:${PORT}/healthz"
