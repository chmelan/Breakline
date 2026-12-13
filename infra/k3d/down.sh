#!/usr/bin/env bash
# Deletes the local cluster and everything in it, including the database volume.
set -euo pipefail
k3d cluster delete "${CLUSTER:-breakline}"
