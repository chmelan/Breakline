# deployment Specification

## Purpose

Defines how Breakline's services are packaged and configured for Kubernetes, so every environment runs the same tested, secure manifests.

## Requirements

### Requirement: Services report their health to the cluster

The API and web deployments SHALL declare liveness and readiness probes so the cluster restarts a stuck container and only routes traffic to ready ones.

#### Scenario: API health probes
- **WHEN** the chart is rendered with default values
- **THEN** the API container has liveness and readiness probes on HTTP `/healthz` at the API port

#### Scenario: Web health probes
- **WHEN** the chart is rendered with default values
- **THEN** the web container has liveness and readiness probes on HTTP `/` at the web port

### Requirement: Containers run unprivileged

Every container the chart creates SHALL run as a non-root user, without privilege escalation, with all Linux capabilities dropped and a read-only root filesystem.

#### Scenario: Hardened security context
- **WHEN** the chart is rendered with any supported values file
- **THEN** every container sets `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true` and drops `ALL` capabilities

### Requirement: Images are deployed by explicit tag

The chart SHALL deploy images by an explicit tag and refuse to render without one, so every running pod traces back to a known build.

#### Scenario: Tag set
- **WHEN** `image.tag` is `abc123`
- **THEN** the API runs `ghcr.io/chmelan/breakline-api:abc123` and the web app runs `ghcr.io/chmelan/breakline-web:abc123`

#### Scenario: Tag missing
- **WHEN** `image.tag` is empty
- **THEN** rendering fails with a message asking for `image.tag`

### Requirement: Bundled database is optional and never ships a default password

The chart SHALL create a Postgres database only when enabled, and SHALL require its password to come from an existing Secret or an explicitly set value.

#### Scenario: Database disabled
- **WHEN** `postgres.enabled` is false
- **THEN** no database StatefulSet or Service is rendered and the API gets no `DATABASE_URL`

#### Scenario: Database enabled with an existing secret
- **WHEN** `postgres.enabled` is true and `postgres.auth.existingSecret` names a Secret
- **THEN** the database and the API read the password from that Secret

#### Scenario: Database enabled without a password
- **WHEN** `postgres.enabled` is true and neither `postgres.auth.existingSecret` nor `postgres.auth.password` is set
- **THEN** rendering fails with a message asking for one of them

### Requirement: Public traffic is routed by host name

When ingress is enabled, the chart SHALL route the site's host name to the web app and the `api.` subdomain to the API.

#### Scenario: Ingress enabled
- **WHEN** `ingress.enabled` is true and `ingress.host` is `breakline.example`
- **THEN** `breakline.example` routes to the web Service and `api.breakline.example` routes to the API Service

#### Scenario: Ingress disabled
- **WHEN** `ingress.enabled` is false
- **THEN** no Ingress is rendered

### Requirement: Environments are deployed from git

Staging and production SHALL be described as Argo CD applications that point at the chart in this repository. Staging SHALL sync automatically and correct drift; production SHALL wait for a manual sync.

#### Scenario: Staging follows main
- **WHEN** the staging application manifest is validated
- **THEN** it targets `infra/helm/breakline` on `main` with the staging values file, and automated sync has prune and self-heal on

#### Scenario: Production waits for a person
- **WHEN** the production application manifest is validated
- **THEN** it targets the production values file and has no automated sync
