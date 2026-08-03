const REMOTE_NAME = 'fab-3d-provider';

let loadPromise: Promise<void> | undefined;

/**
 * Idempotently initialises module federation and loads + registers the
 * <trb-fab-3d-viewer> custom element. The cached promise is cleared on failure so
 * a subsequent call (e.g. a Retry button) re-attempts the load.
 *
 * `@module-federation/runtime` is imported LAZILY: it (via its
 * `@preact/signals-core` dependency) ships ESM-only code that not every
 * consumer's Jest config can parse. A top-level import would make the whole
 * data-access barrel unparseable in those test environments; deferring the
 * import to the first call keeps the barrel side-effect free.
 */
export function loadFab3DRemote(remoteEntry: string): Promise<void> {
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    const { init, loadRemote } = await import('@module-federation/runtime');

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
