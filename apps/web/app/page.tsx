import { EditorLoader } from "./editor/editor-loader";

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Breakline</h1>
      <EditorLoader />
    </main>
  );
}
