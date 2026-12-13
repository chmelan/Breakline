"use client";

import dynamic from "next/dynamic";

/** Konva needs the browser's canvas, so the editor only renders on the client. */
export const EditorLoader = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <p className="text-slate-500">Loading the editor…</p>,
});
