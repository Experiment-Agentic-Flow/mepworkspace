// Utility to create the data processor worker using import.meta.url
export function createDataProcessorWorker(): Worker | null {
  try {
    return new Worker(new URL('../workers/data-processor.worker.ts', import.meta.url));
  } catch (error) {
    console.error('Failed to create data processor worker:', error);
    return null;
  }
}
