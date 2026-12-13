#!/usr/bin/env bash
# Checks the Argo CD manifests against the "Environments are deployed from git"
# scenarios in openspec/changes/add-kubernetes-deployment. Needs yq (mikefarah).
set -euo pipefail
cd "$(dirname "$0")"
fail=0
check() { # description, file, yq expression that must print "true"
  if [ "$(yq "$3" "$2")" = "true" ]; then echo "PASS  $1"; else echo "FAIL  $1 ($2: $3)"; fail=1; fi
}

check "Staging follows main: chart path"   breakline-staging.yaml '.spec.source.path == "infra/helm/breakline"'
check "Staging follows main: branch"       breakline-staging.yaml '.spec.source.targetRevision == "main"'
check "Staging follows main: values"       breakline-staging.yaml '(.spec.source.helm.valueFiles | length) == 1 and .spec.source.helm.valueFiles[0] == "../envs/staging.yaml"'
check "Staging follows main: prune"        breakline-staging.yaml '.spec.syncPolicy.automated.prune == true'
check "Staging follows main: self-heal"    breakline-staging.yaml '.spec.syncPolicy.automated.selfHeal == true'
check "Production waits for a person: values"  breakline-prod.yaml '(.spec.source.helm.valueFiles | length) == 1 and .spec.source.helm.valueFiles[0] == "../envs/prod.yaml"'
check "Production waits for a person: manual"  breakline-prod.yaml '.spec.syncPolicy.automated == null'

for env in staging prod; do
  if [ -f "../helm/envs/$env.yaml" ]; then echo "PASS  Values file exists for $env"; else echo "FAIL  missing ../helm/envs/$env.yaml"; fail=1; fi
done
exit $fail
