import { effect, Injectable } from '@angular/core';
import { OcrSearchHighlight } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricSearchHighlight, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../framework/+state/active-canvas';
import Calculate from '../framework/core/calculate';

@Injectable({
  providedIn: 'root',
})
export class OcrSearchHighlightService {
  constructor(
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly calculate: Calculate,
  ) {
    effect(() => {
      const highlights = this.sharedGraphicalTakeoffFacade.ocrSearchHighlights();
      const activeIndex = this.sharedGraphicalTakeoffFacade.activeOcrHighlightIndex();
      this.applyHighlights(highlights, activeIndex);
    });
  }

  private applyHighlights(highlights: OcrSearchHighlight[], activeIndex: number): void {
    this.clearHighlights();

    if (!ActiveCanvas.canvas || !ActiveCanvas.backgroundCanvas?.backgroundImage || highlights.length === 0) {
      return;
    }

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    const rects: FabricSearchHighlight[] = highlights.map((highlight, index) => {
      const [x1, y1, x2, y2] = highlight.boundingBox;
      const isActive = index === activeIndex;

      // Convert top-left and bottom-right from OCR coords to canvas coords, then derive the center.
      const tl = this.calculate.getCanvasCoordsFromOcrCoords(x1, y1);
      const br = this.calculate.getCanvasCoordsFromOcrCoords(x2, y2);

      const rect = new fabric.Rect({
        left: (tl.x + br.x) / 2,
        top: (tl.y + br.y) / 2,
        originX: 'center',
        originY: 'center',
        width: Math.abs(br.x - tl.x),
        height: Math.abs(br.y - tl.y),
        angle: img.angle ?? 0,
        fill: isActive ? 'rgba(255, 165, 0, 0.45)' : 'rgba(255, 255, 0, 0.35)',
        stroke: isActive ? 'rgba(220, 100, 0, 1)' : 'rgba(180, 150, 0, 1)',
        strokeWidth: 1,
        selectable: false,
        evented: false,
        hasControls: false,
        hasBorders: false,
      }) as FabricSearchHighlight;

      rect.groupType = MiscFabricGroupType.ocrSearchHighlight;

      return rect;
    });

    ActiveCanvas.canvas.add(...(rects as any[]));
    ActiveCanvas.canvas.requestRenderAll();
  }

  private clearHighlights(): void {
    if (!ActiveCanvas.canvas) {
      return;
    }

    const toRemove = ActiveCanvas.canvas
      .getObjects()
      .filter((obj: any) => obj.groupType === MiscFabricGroupType.ocrSearchHighlight);

    if (toRemove.length > 0) {
      ActiveCanvas.canvas.remove(...toRemove);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }
}
