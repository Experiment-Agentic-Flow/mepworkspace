export class ViewPortHelper {
  private scrollPollIntervalId: ReturnType<typeof setInterval> | undefined;

  constructor(public viewPort: { scrollToIndex: (index: number, type: string) => void }) {
  }

  scrollToIndex(index: number) {
    const intervalMilli = 500;
    let count = 5000 / intervalMilli;
    // Guard against stacking: each wizard step can re-trigger this, so clear any poll already running.
    this.clearScrollPollInterval();
    this.scrollPollIntervalId = setInterval(() => {
      if (this.viewPort || count <= 0) {
        this.clearScrollPollInterval();
        if (this.viewPort)
          this.viewPort.scrollToIndex(index ? index-1 : index, "smooth");
        }
        --count;
    }, intervalMilli);
  }

  clearScrollPollInterval() {
    if (this.scrollPollIntervalId !== undefined) {
      clearInterval(this.scrollPollIntervalId);
      this.scrollPollIntervalId = undefined;
    }
  }
}