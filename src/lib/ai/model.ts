import {cookies} from "next/headers";
import {env} from "@/lib/env";

// Which installed model the app drives is stored in a cookie rather than in the database:
// it points at one of the LOCAL Ollama server's models, so it belongs to the machine
// running Ollama rather than to a synced account profile. The value is validated against
// the installed list before it is ever written (see api/ollama/models/route.ts), and
// re-validated in shape here, so a forged cookie cannot steer generateStructured at will.
export const OLLAMA_MODEL_COOKIE = "applywise_ollama_model";

// Ollama tags look like `gemma4:latest`, `qwen3:8b`, or `Namespace/Model:tag`.
const MODEL_NAME = /^[\w.-]+(?:\/[\w.-]+)*(?::[\w.-]+)?$/;
const TAGS_TIMEOUT_MS = 10_000;

export type InstalledModel = {name: string; size: number; parameterSize: string; quantization: string};

type TagsPayload = {
  models?: Array<{name?: string; size?: number; details?: {parameter_size?: string; quantization_level?: string}}>;
  error?: string;
};

export function ollamaEndpoint(path: string): string {
  return env.OLLAMA_BASE_URL.replace(/\/$/, "") + path;
}

export function isValidModelName(name: string): boolean {
  return name.length > 0 && name.length <= 128 && MODEL_NAME.test(name);
}

// Everything installed on the configured Ollama server — the API behind `ollama list`.
export async function listInstalledModels(): Promise<InstalledModel[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TAGS_TIMEOUT_MS);
  try {
    const response = await fetch(ollamaEndpoint("/api/tags"), {signal: controller.signal, cache: "no-store"});
    const payload = (await response.json()) as TagsPayload;
    if (!response.ok) throw new Error(payload.error || "Ollama returned HTTP " + response.status);
    return (payload.models ?? [])
      .map((model) => ({
        name: (model.name ?? "").trim(),
        size: model.size ?? 0,
        parameterSize: model.details?.parameter_size ?? "",
        quantization: model.details?.quantization_level ?? "",
      }))
      .filter((model) => model.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Ollama did not respond within " + TAGS_TIMEOUT_MS / 1000 + "s.");
    }
    if (error instanceof TypeError) {
      throw new Error("Could not reach Ollama at " + env.OLLAMA_BASE_URL + " — is `ollama serve` running?");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// Every AI call resolves its model through here, so a change in Settings takes effect on
// the next run with no restart. Falls back to OLLAMA_MODEL when nothing is selected, the
// stored value is malformed, or there is no request scope at all (unit tests, scripts).
export async function resolveOllamaModel(): Promise<string> {
  try {
    const selected = (await cookies()).get(OLLAMA_MODEL_COOKIE)?.value?.trim();
    if (selected && isValidModelName(selected)) return selected;
  } catch {
    // cookies() throws outside a request scope; the env default is the right answer there.
  }
  return env.OLLAMA_MODEL;
}
