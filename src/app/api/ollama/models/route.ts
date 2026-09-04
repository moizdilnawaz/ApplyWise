import {cookies} from "next/headers";
import {z} from "zod";
import {isValidModelName, listInstalledModels, OLLAMA_MODEL_COOKIE, resolveOllamaModel} from "@/lib/ai/model";
import {isDemoMode} from "@/lib/env";
import {requireUserId} from "@/lib/supabase/server";

const SELECTION_MAX_AGE = 60 * 60 * 24 * 365;
const schema = z.object({model: z.string().trim().refine(isValidModelName, "That is not a valid Ollama model name.")});

// GET lists the local Ollama server's installed models plus the one currently in use;
// PATCH records a new choice. The chosen name must appear in the installed list, so the
// cookie generateStructured trusts can only ever hold a model Ollama actually has.
export async function GET() {
  try {
    if (!isDemoMode) await requireUserId();
    const [models, selected] = await Promise.all([listInstalledModels(), resolveOllamaModel()]);
    return Response.json({models, selected}, {headers: {"Cache-Control": "private, no-store"}});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not list the installed Ollama models.";
    if (message === "Unauthorized") return Response.json({error: message, models: []}, {status: 401});
    // Ollama being unreachable is expected (it may simply not be running), so still report
    // the configured model — the picker shows it while explaining why the list is empty.
    return Response.json({error: message, models: [], selected: await resolveOllamaModel()}, {status: 503});
  }
}

export async function PATCH(request: Request) {
  try {
    if (!isDemoMode) await requireUserId();
    const {model} = schema.parse(await request.json());
    const installed = await listInstalledModels();
    if (!installed.some((candidate) => candidate.name === model)) {
      return Response.json({error: "`" + model + "` is not installed. Run `ollama pull " + model + "` first."}, {status: 400});
    }
    (await cookies()).set(OLLAMA_MODEL_COOKIE, model, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SELECTION_MAX_AGE,
    });
    return Response.json({selected: model});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the model selection.";
    const status = error instanceof z.ZodError ? 400 : message === "Unauthorized" ? 401 : 500;
    return Response.json({error: error instanceof z.ZodError ? error.issues[0]?.message ?? message : message}, {status});
  }
}
