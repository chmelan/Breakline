import { z } from "zod";
import { BunkerRef } from "./bunker.js";
import { feetToMetres } from "./units.js";

export const CURRENT_SCHEMA_VERSION = 1;

/** Standard NXL speedball field: 150 ft long, 120 ft wide, on a 10 ft grid. */
export const DEFAULT_FIELD = {
  length_m: feetToMetres(150),
  width_m: feetToMetres(120),
  grid_m: feetToMetres(10),
} as const;

/** The longest a field side can be, in metres. */
export const FIELD_MAX_M = 200;

export const Field = z.object({
  width_m: z.number().positive().max(FIELD_MAX_M),
  length_m: z.number().positive().max(FIELD_MAX_M),
  grid_m: z.number().positive(),
  surface: z.enum(["turf", "grass", "dirt", "indoor"]).default("turf"),
});

/**
 * One bunker placed on the field. Coordinates are metres from the field centre:
 * x across the field, y along it (towards a start box). Rotation is in degrees.
 */
export const BunkerInstance = z.object({
  id: z.string().min(1),
  ref: BunkerRef,
  x: z.number(),
  y: z.number(),
  rot: z.number().min(0).lt(360),
  mirrorOf: z.string().nullable().default(null),
});
export type BunkerInstance = z.infer<typeof BunkerInstance>;

/** mirror-y = mirror across the 50, mirror-x = side to side, rotate-180 = around the centre. */
export const Symmetry = z.enum(["none", "mirror-x", "mirror-y", "rotate-180"]);
export type Symmetry = z.infer<typeof Symmetry>;

export const Layout = z
  .object({
    schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
    field: Field,
    symmetry: Symmetry.default("mirror-y"),
    bunkers: z.array(BunkerInstance),
  })
  .superRefine((layout, ctx) => {
    const ids = new Set<string>();
    for (const [i, b] of layout.bunkers.entries()) {
      if (ids.has(b.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["bunkers", i, "id"],
          message: `duplicate id ${b.id}`,
        });
      }
      ids.add(b.id);
      const halfW = layout.field.width_m / 2;
      const halfL = layout.field.length_m / 2;
      if (Math.abs(b.x) > halfW || Math.abs(b.y) > halfL) {
        ctx.addIssue({
          code: "custom",
          path: ["bunkers", i],
          message: `bunker ${b.id} is off the field`,
        });
      }
    }
    for (const [i, b] of layout.bunkers.entries()) {
      if (b.mirrorOf !== null && !ids.has(b.mirrorOf)) {
        ctx.addIssue({
          code: "custom",
          path: ["bunkers", i, "mirrorOf"],
          message: `mirrorOf points at unknown bunker ${b.mirrorOf}`,
        });
      }
    }
  });
export type Layout = z.infer<typeof Layout>;

export const emptyLayout = (): Layout => ({
  schemaVersion: CURRENT_SCHEMA_VERSION,
  field: { ...DEFAULT_FIELD, surface: "turf" },
  symmetry: "mirror-y",
  bunkers: [],
});

/** JSON Schema for non-TypeScript consumers such as the Python vision worker. */
export const layoutJsonSchema = () => z.toJSONSchema(Layout, { io: "input" });
