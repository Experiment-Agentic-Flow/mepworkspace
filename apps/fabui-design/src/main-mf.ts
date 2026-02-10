/**
 * Module Federation entry for fabui-design (host).
 * Used only when running build-mf / serve-mf. Default build uses main.ts.
 *
 * Resilience: each remote is health-checked before being registered with the
 * MF runtime.  If a remote is unreachable or returns non-JSON (e.g. an HTML
 * fallback page), it is silently skipped so the host app always boots.
 */

/**
 * Probe a remote entry URL.  The MF runtime expects the remote to serve a
 * JSON manifest at its root (or at `<entry>/mf-manifest.json`).  If the
 * response is not valid JSON we treat the remote as unavailable.
 */
async function isRemoteAvailable(entry: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(entry, { method: 'GET', signal: controller.signal });
    clearTimeout(id);
    if (!res.ok) return false;
    const text = await res.text();
    // Quick sanity check – the MF manifest starts with `{`
    return text.replace(/^\s+/, '').startsWith('{');
  } catch {
    return false;
  }
}

async function bootstrap(): Promise<void> {
  let hasRemotes = false;

  try {
    const res = await fetch('/module-federation.manifest.json');
    const manifest: Record<string, string> = await res.json();

    // Only include remotes that are actually reachable and serving JSON.
    const checks = await Promise.all(
      Object.entries(manifest).map(async ([name, entry]) => ({
        name,
        entry,
        available: await isRemoteAvailable(entry),
      }))
    );

    const availableRemotes = checks
      .filter((r) => r.available)
      .map(({ name, entry }) => ({ name, entry }));

    const skipped = checks.filter((r) => !r.available).map((r) => r.name);
    if (skipped.length) {
      console.warn(
        `[MF Host] Skipping unavailable remotes: ${skipped.join(', ')}. ` +
          'The fallback UI will be shown for those routes.'
      );
    }

    if (availableRemotes.length > 0) {
      const { init } = await import('@module-federation/enhanced/runtime');
      await init({ name: 'fabui-design', remotes: availableRemotes });
      hasRemotes = true;
    }
  } catch (err) {
    console.warn('[MF Host] Module Federation init failed – booting without remotes.', err);
  }

  if (!hasRemotes) {
    console.info('[MF Host] No remotes loaded – starting app without Module Federation.');
  }

  // Always bootstrap the Angular app, even if no remotes are available.
  try {
    await import('./bootstrap');
  } catch (err) {
    console.error('[MF Host] Bootstrap error:', err);
  }
}

bootstrap();
