{{- define "breakline.fullname" -}}
{{- if contains .Chart.Name .Release.Name -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "breakline.labels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Values.image.tag | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
{{- end -}}

{{- define "breakline.selector" -}}
app.kubernetes.io/name: {{ .root.Chart.Name }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
app.kubernetes.io/component: {{ .component }}
{{- end -}}

{{- define "breakline.image" -}}
{{- $tag := required "image.tag is required: set it to the commit SHA CI built" .root.Values.image.tag -}}
{{- printf "%s/breakline-%s:%s" .root.Values.image.registry .component $tag -}}
{{- end -}}

{{/* Pod-level security settings shared by every workload. */}}
{{- define "breakline.podSecurityContext" -}}
runAsNonRoot: true
runAsUser: {{ .uid | default 65532 }}
runAsGroup: {{ .uid | default 65532 }}
fsGroup: {{ .uid | default 65532 }}
seccompProfile:
  type: RuntimeDefault
{{- end -}}

{{/* Container-level security settings shared by every container. */}}
{{- define "breakline.containerSecurityContext" -}}
allowPrivilegeEscalation: false
readOnlyRootFilesystem: true
capabilities:
  drop: ["ALL"]
{{- end -}}

{{- define "breakline.postgresSecretName" -}}
{{- if .Values.postgres.auth.existingSecret -}}
{{- .Values.postgres.auth.existingSecret -}}
{{- else -}}
{{- printf "%s-postgres" (include "breakline.fullname" .) -}}
{{- end -}}
{{- end -}}

{{- define "breakline.checkPostgresAuth" -}}
{{- if and .Values.postgres.enabled (not .Values.postgres.auth.existingSecret) (not .Values.postgres.auth.password) -}}
{{- fail "postgres is enabled: set postgres.auth.existingSecret or postgres.auth.password" -}}
{{- end -}}
{{- end -}}
