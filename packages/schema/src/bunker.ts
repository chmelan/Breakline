import { z } from "zod";

/** A 2D point in metres, relative to the bunker's own origin. */
export const Point = z.tuple([z.number(), z.number()]);

/** The 2D outline of a bunker, extruded to its height for 3D and line-of-sight. */
export const Footprint = z.discriminatedUnion("shape", [
  z.object({
    shape: z.literal("polygon"),
    points: z.array(Point).min(3),
    height_m: z.number().positive(),
  }),
  z.object({
    shape: z.literal("circle"),
    radius_m: z.number().positive(),
    height_m: z.number().positive(),
  }),
]);
export type Footprint = z.infer<typeof Footprint>;

/** Reference to an immutable bunker version, such as "std/dorito@2". */
export const BunkerRef = z
  .string()
  .regex(/^[a-z0-9-]+\/[a-z0-9-]+@\d+$/, "expected owner/slug@version, e.g. std/dorito@1");
export type BunkerRef = z.infer<typeof BunkerRef>;

export const BunkerDefinition = z.object({
  ref: BunkerRef,
  name: z.string().min(1),
  category: z.enum(["inflatable", "wall", "tower", "other"]),
  footprint: Footprint,
});
export type BunkerDefinition = z.infer<typeof BunkerDefinition>;
