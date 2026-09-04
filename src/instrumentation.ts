import * as Sentry from "@sentry/nextjs";
export async function register(){
  if(process.env.NEXT_RUNTIME==="nodejs"){
    // pdf-parse (used by /api/documents) bundles pdf.js, which references the
    // browser globals DOMMatrix/ImageData/Path2D. pdf-parse tries to self-polyfill
    // them from @napi-rs/canvas via process.getBuiltinModule(), which only exists
    // on Node >=20.16 — so on older runtimes that fails and importing pdf-parse
    // throws "DOMMatrix is not defined". Defining empty stubs here in register()
    // (which runs once at server startup, before any route can import pdf-parse)
    // guarantees the globals exist first. Guarded so we never clobber a real
    // implementation; text extraction never uses them (pdf.js does its own math).
    const g=globalThis as Record<string,unknown>;
    if(typeof g.DOMMatrix==="undefined")g.DOMMatrix=class DOMMatrix{};
    if(typeof g.ImageData==="undefined")g.ImageData=class ImageData{};
    if(typeof g.Path2D==="undefined")g.Path2D=class Path2D{};
    await import("./sentry.server.config");
  }
  if(process.env.NEXT_RUNTIME==="edge")await import("./sentry.edge.config");
}
export const onRequestError=Sentry.captureRequestError;
