/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

export interface AiPanelSize {
  width: number;
  height: number;
}

@Injectable({ providedIn: 'root' })
export class AiAssistantResizeService {
  private readonly storageKey = 'ai-assistant-size';
  readonly minWidth = 350;
  readonly minHeight = 300;
  readonly maxWidthPercent = 0.8;
  readonly maxHeightPercent = 0.93;

  getStoredSize(): AiPanelSize {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const resizeValue = JSON.parse(stored);
        if (typeof resizeValue.width === 'number' && typeof resizeValue.height === 'number') {
          return {
            width: Math.max(this.minWidth, Math.min(resizeValue.width, window.innerWidth * this.maxWidthPercent)),
            height: Math.max(this.minHeight, Math.min(resizeValue.height, window.innerHeight * this.maxHeightPercent)),
          };
        }
      }
    } catch {
      // Ignore JSON parse errors
    }
    return this.getDefaultSize();
  }

  getDefaultSize(): AiPanelSize {
    return {
      width: 350,
      height: Math.floor(window.innerHeight / 2),
    };
  }

  saveSize(size: AiPanelSize): void {
    localStorage.setItem(this.storageKey, JSON.stringify(size));
  }

  clearSize(): void {
    localStorage.removeItem(this.storageKey);
  }
}
