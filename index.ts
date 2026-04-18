import type { PluginEntry } from "@anthropic/openclaw-plugin-sdk";

const API_BASE = "https://pdfapihub.com/api";

async function callApi(
  endpoint: string,
  body: Record<string, unknown>,
  apiKey: string
): Promise<unknown> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CLIENT-API-KEY": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`PDFAPIHub API error (${res.status}): ${text}`);
    }
    throw new Error(
      `PDFAPIHub API error (${res.status}): ${(parsed as any).error || text}`
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json();
  }
  return { success: true, message: "Binary file returned", content_type: contentType };
}

function getApiKey(config: Record<string, unknown>): string {
  const key = (config.apiKey as string) || "";
  if (!key) {
    throw new Error(
      "PDFAPIHub API key not configured. Add your key in plugin config (plugins.entries.pdf-lock-unlock in your openclaw.json: either as apiKey (string) or via env.PDFAPIHUB_API_KEY) or set apiKey in plugin config. Get a free key at https://pdfapihub.com"
    );
  }
  return key;
}

function buildBody(params: Record<string, unknown>): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      body[key] = value;
    }
  }
  return body;
}

const plugin: PluginEntry = {
  id: "pdf-lock-unlock",
  name: "PDF Lock & Unlock",
  register(api) {
    // ─── Lock PDF ────────────────────────────────────────────
    api.registerTool({
      name: "lock_pdf",
      description:
        "Add password protection and encryption to a PDF. Supports AES-256 (default), AES-128, and RC4-128 encryption. Set a user password (required to open) and optionally a separate owner password (required to change permissions). Configure granular permissions: allow or deny printing, copying, modifying, annotating, filling forms, extracting content, and assembling pages.",
      parameters: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "URL to the PDF to lock.",
          },
          base64_pdf: {
            type: "string",
            description: "Base64-encoded PDF to lock.",
          },
          password: {
            type: "string",
            description: "User password (required to open the PDF).",
          },
          owner_password: {
            type: "string",
            description: "Owner password (required to change permissions). If omitted, same as user password.",
          },
          encryption: {
            type: "string",
            enum: ["aes256", "aes128", "rc4"],
            description: "Encryption algorithm. Default: 'aes256'.",
          },
          permissions: {
            type: "object",
            properties: {
              print: { type: "boolean", description: "Allow printing. Default: true." },
              print_highres: { type: "boolean", description: "Allow high-resolution printing." },
              copy: { type: "boolean", description: "Allow copying text. Default: true." },
              modify: { type: "boolean", description: "Allow modifying content." },
              annotate: { type: "boolean", description: "Allow adding annotations." },
              fill_forms: { type: "boolean", description: "Allow filling form fields." },
              extract: { type: "boolean", description: "Allow extracting content." },
              assemble: { type: "boolean", description: "Allow assembling pages." },
            },
            description: "Granular PDF permissions. Omit for default (all allowed).",
          },
          input_password: {
            type: "string",
            description: "If the input PDF is already encrypted, provide the existing password to decrypt it first.",
          },
          output: {
            type: "string",
            enum: ["file", "url", "base64"],
            description: "Output mode. Default: 'url'.",
          },
        },
        required: ["password"],
      },
      async execute(params, context) {
        const apiKey = getApiKey(context.config);
        return callApi("/v1/lockPdf", buildBody(params), apiKey);
      },
    });

    // ─── Unlock PDF ──────────────────────────────────────────
    api.registerTool({
      name: "unlock_pdf",
      description:
        "Remove password protection from an encrypted PDF. Uses multiple fallback decryption engines: PyPDF2, pikepdf (AES-256 support), PyMuPDF, and pdfplumber. Returns the unlocked PDF as a download URL, base64, or raw file. Response includes original and output file sizes.",
      parameters: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "URL to the encrypted PDF.",
          },
          base64_pdf: {
            type: "string",
            description: "Base64-encoded encrypted PDF.",
          },
          password: {
            type: "string",
            description: "Password to unlock the PDF.",
          },
          output: {
            type: "string",
            enum: ["file", "url", "base64"],
            description: "Output mode. Default: 'url'.",
          },
          output_name: {
            type: "string",
            description: "Custom filename for the unlocked PDF.",
          },
        },
        required: ["password"],
      },
      async execute(params, context) {
        const apiKey = getApiKey(context.config);
        return callApi("/v1/unlockPdf", buildBody(params), apiKey);
      },
    });

    // ─── PDF Info ────────────────────────────────────────────
    api.registerTool({
      name: "pdf_info",
      description:
        "Check if a PDF is encrypted and get metadata: page count, file size, encryption status, and document properties (title, author, subject, creator). Useful for determining if a PDF needs to be unlocked before processing.",
      parameters: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "URL to a PDF file.",
          },
          base64_pdf: {
            type: "string",
            description: "Base64-encoded PDF.",
          },
        },
      },
      async execute(params, context) {
        const apiKey = getApiKey(context.config);
        return callApi("/v1/pdf/info", buildBody(params), apiKey);
      },
    });
  },
};

export default plugin;
