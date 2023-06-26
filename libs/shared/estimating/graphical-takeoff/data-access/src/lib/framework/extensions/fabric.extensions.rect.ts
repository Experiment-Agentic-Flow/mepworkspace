import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsRect {
  initializeExtension() {
    fabric.Rect.prototype.isValidSize = function (this: fabric.Rect) {
      const minSize = (this.strokeWidth || 1) * 2;
      return this.width > minSize && this.height > minSize;
    };
  }
}

declare global {
  namespace fabric {
    interface Rect {
      detailScaleMultiplier?: number;
      workspaceId?: string;
      isValidSize(): boolean;
    }
  }
}
