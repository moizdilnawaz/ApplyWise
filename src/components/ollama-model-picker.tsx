"use client";

import {useEffect, useState} from "react";
import {MaterialIcon, Select} from "@/components/ui";

// Mirrors the shape returned by /api/ollama/models; declared here so this client component
// never reaches into the server-only module that talks to Ollama.
type InstalledModel = {name: string; size: number; parameterSize: string; quantization: string};
type ModelsResponse = {models?: InstalledModel[]; selected?: string; error?: string};
type Status = "loading" | "idle" | "saving" | "saved";

async function fetchModels(): Promise<ModelsResponse> {
  const response = await fetch("/api/ollama/models", {cache: "no-store"});
  return (await response.json()) as ModelsResponse;
}

function describe(model: InstalledModel): string {
  const size = model.size > 0 ? (model.size / 1024 ** 3).toFixed(1) + " GB" : "";
  const detail = [model.parameterSize, model.quantization, size].filter(Boolean).join(" · ");
  return detail ? model.name + " — " + detail : model.name;
}

// Selecting a model saves immediately: the whole point of the control is that the next
// analysis, import, or tailoring run uses it, so there is nothing to batch behind a Save
// button. The route rejects anything Ollama does not actually have installed.
export function OllamaModelPicker() {
  const [models, setModels] = useState<InstalledModel[]>([]);
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const payload = await fetchModels();
        if (!active) return;
        setModels(payload.models ?? []);
        if (payload.selected) setSelected(payload.selected);
        setError(payload.error ?? "");
      } catch {
        if (active) setError("Could not load the model list.");
      } finally {
        if (active) setStatus("idle");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    setStatus("loading");
    setError("");
    try {
      const payload = await fetchModels();
      setModels(payload.models ?? []);
      if (payload.selected) setSelected(payload.selected);
      setError(payload.error ?? "");
    } catch {
      setError("Could not load the model list.");
    } finally {
      setStatus("idle");
    }
  }

  async function choose(model: string) {
    const previous = selected;
    setSelected(model);
    setStatus("saving");
    setError("");
    try {
      const response = await fetch("/api/ollama/models", {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({model}),
      });
      const payload = (await response.json()) as ModelsResponse;
      if (!response.ok) throw new Error(payload.error ?? "Could not save the model selection.");
      setSelected(payload.selected ?? model);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch (saveError) {
      setSelected(previous);
      setStatus("idle");
      setError(saveError instanceof Error ? saveError.message : "Could not save the model selection.");
    }
  }

  // A configured model that is not installed (or a list we could not fetch) still has to be
  // selectable, otherwise the dropdown would silently misreport which model actually runs.
  const options =
    selected && !models.some((model) => model.name === selected)
      ? [{name: selected, size: 0, parameterSize: "", quantization: ""}, ...models]
      : models;
  const busy = status === "loading" || status === "saving";

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        <div className="flex-1 min-w-0">
          <label htmlFor="ollama-model" className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
            Active Model
          </label>
          <Select
            id="ollama-model"
            className="text-xs md:text-sm"
            value={selected}
            disabled={busy || !options.length}
            onChange={(event) => void choose(event.target.value)}
          >
            {options.length ? (
              options.map((model) => (
                <option key={model.name} value={model.name}>
                  {describe(model)}
                </option>
              ))
            ) : (
              <option value="">{status === "loading" ? "Loading models…" : "No models installed"}</option>
            )}
          </Select>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={busy}
          className="btn-secondary text-xs py-2 px-3 shrink-0 disabled:opacity-50"
        >
          <MaterialIcon name="refresh" size={14} />
          Refresh
        </button>
      </div>

      <p className="font-body text-[11px] text-on-surface-variant">
        Every resume import, ATS review, job analysis, and tailoring run uses this model.
        {models.length > 0 && ` ${models.length} installed on your Ollama server.`}
      </p>

      {status === "saving" && <p className="font-body text-[11px] text-on-surface-variant">Switching model…</p>}
      {status === "saved" && (
        <p className="font-body text-[11px] font-semibold text-tertiary-container">Saved — new runs use {selected}.</p>
      )}
      {error && <p className="font-body text-[11px] font-semibold text-error">{error}</p>}
    </div>
  );
}
