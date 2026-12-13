import { CURRENT_SCHEMA_VERSION, Layout } from "./layout.js";

export type ParseLayoutResult =
  | { ok: true; layout: Layout }
  | { ok: false; reason: "newer-version" | "invalid"; errors: string[] };

/**
 * Upgrades a layout from an older schemaVersion to the next one.
 * Key = the version being upgraded from. Empty until the first shape change.
 */
const migrations: Record<number, (doc: Record<string, unknown>) => Record<string, unknown>> = {};

const versionOf = (input: unknown): number | undefined => {
  if (typeof input !== "object" || input === null) return undefined;
  const v = (input as { schemaVersion?: unknown }).schemaVersion;
  return typeof v === "number" ? v : undefined;
};

/**
 * Validate a layout from outside the app (a file, browser storage, a request body).
 * Rejects layouts from newer versions, upgrades older ones, then checks the schema.
 */
export const parseLayout = (input: unknown): ParseLayoutResult => {
  let doc = input;
  let version = versionOf(doc);
  if (version !== undefined && version > CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      reason: "newer-version",
      errors: [
        `This layout was made by a newer version of Breakline (schema ${version}, this app reads up to ${CURRENT_SCHEMA_VERSION}).`,
      ],
    };
  }
  while (version !== undefined && version < CURRENT_SCHEMA_VERSION) {
    const migrate = migrations[version];
    if (!migrate) break;
    doc = migrate(doc as Record<string, unknown>);
    version = versionOf(doc);
  }
  const result = Layout.safeParse(doc);
  if (result.success) return { ok: true, layout: result.data };
  return {
    ok: false,
    reason: "invalid",
    errors: result.error.issues.map((i) =>
      i.path.length > 0 && i.code !== "custom" ? `${i.path.join(".")}: ${i.message}` : i.message,
    ),
  };
};
