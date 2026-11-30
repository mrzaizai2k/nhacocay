/**
 * Writes content/schema.json (JSON Schema) from the zod schemas in app/content/schema.ts.
 * Each content file points at it with "$schema", so VS Code (or a future editing UI)
 * validates and autocompletes the JSON.
 *
 *   npm run schema
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { mediaSchema, sectionsSchema, siteSchema, textSchema } from "../app/content/schema.ts";

const out = join(import.meta.dirname, "..", "content", "schema.json");

const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Nhà Có Cây site content",
  $defs: {
    site: z.toJSONSchema(siteSchema, { target: "draft-2020-12" }),
    media: z.toJSONSchema(mediaSchema, { target: "draft-2020-12" }),
    sections: z.toJSONSchema(sectionsSchema, { target: "draft-2020-12" }),
    text: z.toJSONSchema(textSchema, { target: "draft-2020-12" }),
  },
};

await writeFile(out, JSON.stringify(schema, null, 2) + "\n");
console.log(`✓ wrote ${out}`);
