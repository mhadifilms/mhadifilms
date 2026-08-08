const TAURI_COMMAND_EVENT = "shotgraph-command";

/**
 * Tauri is optional at runtime: browser preview and tests remain available,
 * while packaged builds use the OS webview and native menu event bridge.
 */
export async function initDesktopBridge() {
  const eventApi = globalThis.__TAURI__?.event;
  if (!eventApi?.listen) return false;
  await eventApi.listen(TAURI_COMMAND_EVENT, ({ payload }) => {
    window.dispatchEvent(new CustomEvent(TAURI_COMMAND_EVENT, { detail: String(payload || "") }));
  });
  return true;
}
