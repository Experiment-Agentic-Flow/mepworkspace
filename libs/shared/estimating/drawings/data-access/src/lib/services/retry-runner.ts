export class RetryRunner {
  private connectionRetries = 0;
  readonly CONNECTION_MAX_RETRIES: number;
  readonly connectionRetryIntervalsMs: number[];
  readonly logLabel: string;

  constructor(logLabel: string, maxRetries: number, retryIntervalsMs: number[]) {
    this.logLabel = logLabel;
    this.CONNECTION_MAX_RETRIES = maxRetries;
    this.connectionRetryIntervalsMs = retryIntervalsMs;
  }

  reset() {
    this.connectionRetries = 0;
  }

  retry(callback: () => void) {
    this.connectionRetries++;
    if (this.connectionRetries > this.CONNECTION_MAX_RETRIES) {
      console.error(
        `Failed "${this.logLabel}" after ${this.connectionRetries} retries. Will not try again.`
      );
      return;
    }

    const intervalMsIndex = Math.min(this.connectionRetries - 1, this.connectionRetryIntervalsMs.length - 1);
    const intervalMs = this.connectionRetryIntervalsMs[intervalMsIndex];
    console.warn(
      `Will retry "${this.logLabel}" in ${intervalMs}ms (attempt #${this.connectionRetries}).`
    );
    setTimeout(() => {
      callback();
    }, intervalMs);
  }
}
