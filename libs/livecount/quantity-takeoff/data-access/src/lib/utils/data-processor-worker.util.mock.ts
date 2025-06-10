// This mock avoids import.meta.url and returns a Worker instance for environments that support it.
export function createDataProcessorWorker(): Worker | object {
  // Use a dummy file path and a valid base URL for Jest/Node
  return new Worker(new URL('dummy-worker.ts', 'http://localhost/'), { type: 'module' });
}
