// Utility to create the data processor worker using import.meta.url
export function createDataProcessorWorker(): Worker | null {
  if (typeof Worker !== 'undefined') {
    return new Worker(new URL('../workers/data-processor.worker', import.meta.url));
  }
  return null;
}
