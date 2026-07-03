import type { StreamEvent } from "./types";

export async function readStream(
  url: string,
  body: { message: string; provider?: string; model?: string },
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal,
) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Stream error ${res.status}: ${text}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No readable stream");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();

    if (value) {
      buffer += decoder.decode(value, { stream: true });
    }

    const lines = buffer.split("\n");
    // If not done, keep the last incomplete chunk in the buffer
    if (!done) {
      buffer = lines.pop() || "";
    } else {
      buffer = ""; // flush completely since stream is done
    }

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data: ")) continue;
      const payload = trimmed.slice(6);
      if (!payload || payload === "[DONE]") continue;

      try {
        const event: StreamEvent = JSON.parse(payload);
        onEvent(event);
      } catch {
        // non-JSON SSE line, skip
      }
    }

    if (done) break;
  }
}
