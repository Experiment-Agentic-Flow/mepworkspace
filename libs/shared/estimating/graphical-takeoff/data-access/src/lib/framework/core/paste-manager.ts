import { Injectable } from '@angular/core';

/**
 * Prioritizes paste events.
 */
@Injectable({
  providedIn: 'root',
})
export class PasteManager {
  private readonly pasteEvents: { callback: () => void; type: 'image' | 'annotation' }[] = [];
  private pasteTimeoutId: number;

  /**
   * Adds a paste event to the queue, and fires off only one of them in order to avoid pasting objects from multiple clipboards.
   * Pasting an image has priority over pasting an annotation.
   */
  queuePasteExecution(callback: () => void, type: 'image' | 'annotation') {
    this.pasteEvents.push({ callback, type });

    clearTimeout(this.pasteTimeoutId);
    this.pasteTimeoutId = setTimeout(() => {
      const imageCallback = this.pasteEvents.find((call) => call.type === 'image');
      const annotationCallback = this.pasteEvents.find((call) => call.type === 'annotation');

      if (imageCallback) {
        imageCallback.callback();
      } else if (annotationCallback) {
        annotationCallback.callback();
      }

      this.pasteEvents.length = 0;
    }) as any as number;
  }
}
