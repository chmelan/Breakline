"use client";

import { type Layout, parseLayout } from "@breakline/schema";
import { useState } from "react";
import { buttonClass } from "./ui";

/** Today's date as YYYY-MM-DD in the person's own time zone. */
const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const download = (layout: Layout) => {
  const blob = new Blob([JSON.stringify(layout, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `breakline-layout-${today()}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

/** Read a chosen file and check it the same way saved layouts are checked. */
const readLayoutFile = async (
  file: File,
): Promise<{ ok: true; layout: Layout } | { ok: false; message: string }> => {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    return { ok: false, message: `${file.name} isn't a layout file (it isn't valid JSON).` };
  }
  const result = parseLayout(json);
  if (result.ok) return result;
  return { ok: false, message: `${file.name} wasn't imported. ${result.errors.join(" ")}` };
};

interface LayoutFileProps {
  layout: Layout;
  onReplace: (layout: Layout) => void;
  newLayout: () => Layout;
}

/** New layout, export to a JSON file, and import one back. */
export function LayoutFile({ layout, onReplace, newLayout }: LayoutFileProps) {
  const [confirming, setConfirming] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const result = await readLayoutFile(file);
    // Clear the input so choosing the same file again still fires a change.
    input.value = "";
    if (result.ok) {
      setImportError(null);
      onReplace(result.layout);
    } else {
      setImportError(result.message);
    }
  };

  return (
    <section aria-labelledby="file-heading" className="space-y-2">
      <h2 id="file-heading" className="text-sm font-semibold text-slate-700">
        Layout
      </h2>
      <div className="flex flex-wrap gap-2">
        {confirming ? (
          <>
            <button
              type="button"
              className={buttonClass}
              onClick={() => {
                setConfirming(false);
                setImportError(null);
                onReplace(newLayout());
              }}
            >
              Start a new layout
            </button>
            <button type="button" className={buttonClass} onClick={() => setConfirming(false)}>
              Keep this one
            </button>
          </>
        ) : (
          <button type="button" className={buttonClass} onClick={() => setConfirming(true)}>
            New layout
          </button>
        )}
        <button type="button" className={buttonClass} onClick={() => download(layout)}>
          Export
        </button>
      </div>
      {confirming && (
        <p className="text-xs text-slate-500">
          This clears the field. You can undo it, and exporting first keeps a copy.
        </p>
      )}
      <label className="block text-sm text-slate-700">
        Import a layout file
        <input
          type="file"
          accept="application/json,.json"
          onChange={onFile}
          className="mt-1 block w-full text-xs"
        />
      </label>
      {importError && (
        <p role="alert" className="text-sm text-red-700">
          {importError}
        </p>
      )}
    </section>
  );
}
