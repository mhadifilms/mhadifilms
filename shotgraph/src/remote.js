function apiKey() {
  try { return globalThis.sessionStorage?.getItem("shotgraph-api-key") || ""; } catch { return ""; }
}

export function remoteApiRoot(state = {}) {
  const configured = String(state.settings?.apiEndpoint || globalThis.__SHOTGRAPH_API_URL__ || "").trim().replace(/\/+$/, "");
  if (!configured) return "";
  return /\/api\/v1(?:\.1)?$/i.test(configured) ? configured : `${configured}/api/v1.1`;
}

export async function remoteRequest(state, path, options = {}) {
  const root = remoteApiRoot(state);
  if (!root) throw new Error("No shared API endpoint is configured");
  const response = await fetch(`${root}/${String(path).replace(/^\/+/, "")}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      "x-shotgraph-user": state.currentUserId || "desktop-user",
      ...(apiKey() ? { "x-api-key": apiKey() } : {}),
      ...(options.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Remote API returned ${response.status}`);
  return body;
}
