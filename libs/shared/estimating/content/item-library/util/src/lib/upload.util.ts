export function calculateTimeRemaining(loadedBytes: number, bytesTotal: number, uploadStartTime: number) {
  if (loadedBytes <= 0) {
    return 0; // Immediate return to handle edge case
  }

  const currentTime = new Date().getTime();
  const timeElapsed = currentTime - uploadStartTime;
  const uploadRate = loadedBytes / timeElapsed; // bytes per millisecond
  const bytesRemaining = bytesTotal - loadedBytes;
  const timeRemaining = bytesRemaining / uploadRate;

  return Math.ceil(timeRemaining / 60000); // Convert milliseconds to minutes
}
