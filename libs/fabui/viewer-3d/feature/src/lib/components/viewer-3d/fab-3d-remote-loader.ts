import { init, loadRemote } from '@module-federation/runtime';

const REMOTE_NAME = 'fab-3d-provider';

// Local dev points directly at the locally-served remote (nx serve fab-3d-viewer -> :4800).
// For deployed/non-local use, switch this back to the same-origin reverse proxy:
//   `${window.location.origin}/fabshop3d/mf-manifest.json`
const remoteEntry = `http://localhost:4800/mf-manifest.json`;

let loadPromise: Promise<void> | undefined;

/**
 * Idempotently initialises module federation and loads + registers the
 * <trb-fab-3d-viewer> custom element. The cached promise is cleared on failure so
 * a subsequent call (e.g. a Retry button) re-attempts the load.
 */
export function loadFab3DRemote(): Promise<void> {
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    init({
      name: 'mf-host',
      remotes: [{ name: REMOTE_NAME, entry: remoteEntry, type: 'esm' }],
      shared: {},
    });

    const mod = (await loadRemote(`${REMOTE_NAME}/fab-3d-wc`, {
      from: 'runtime',
    })) as { default: () => void } | null;

    if (!mod?.default) {
      throw new Error('fab-3d-viewer remote did not expose a default export');
    }
    mod.default();
  })().catch((error: unknown) => {
    // Allow a later retry to start fresh.
    loadPromise = undefined;
    throw error;
  });

  return loadPromise;
}
