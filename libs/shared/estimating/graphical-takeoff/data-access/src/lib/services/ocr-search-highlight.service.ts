import { DestroyRef, effect, inject, Injectable, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OcrSearchHighlight } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricObject, FabricSearchHighlight, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { debounceTime } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../framework/+state/active-canvas';
import Calculate from '../framework/core/calculate';

const HIGHLIGHT_FILL_DEFAULT = 'rgb(255, 255, 0)';   // yellow
const HIGHLIGHT_FILL_ACTIVE = 'rgb(255, 165, 0)';    // orange
const HIGHLIGHT_STROKE_DEFAULT = 'rgb(180, 150, 0)'; // dark yellow
const HIGHLIGHT_STROKE_ACTIVE = 'rgb(220, 100, 0)';  // dark orange

@Injectable({
  providedIn: 'root',
})
export class OcrSearchHighlightService {
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  /** Active highlight from the previous effect run — used for the proximity-pan check. */
  private _previousActiveHighlight: OcrSearchHighlight | null = null;
  /** Serialized form of the previous highlights array — used to detect a new search vs. navigation. */
  private _previousHighlightsKey: string | null = null;

  constructor(
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly calculate: Calculate,
  ) {
    effect(() => {
      const highlights = this.sharedGraphicalTakeoffFacade.ocrSearchHighlights();
      const activeIndex = this.sharedGraphicalTakeoffFacade.activeOcrHighlightIndex();
      this.applyHighlights(highlights, activeIndex);
    }, { injector: this.injector });

    // The canvas rendering pipeline (canvas-background.manager) calls removeObjectsFromBackgroundCanvas()
    // ~50ms after any pan/zoom (debounceTime(50) on position$). This wipes our highlight rects.
    // We re-add them after a 100ms debounce (after the pipeline has settled) if they were removed.
    ActiveCanvas.position$
      .pipe(debounceTime(100), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const highlights = this.sharedGraphicalTakeoffFacade.ocrSearchHighlights();
        if (!highlights.length || !ActiveCanvas.backgroundCanvas) {
          return;
        }
        const alreadyPresent = ActiveCanvas.backgroundCanvas
          .getObjects()
          .some((obj) => (obj as any).groupType === MiscFabricGroupType.ocrSearchHighlight);
        if (!alreadyPresent) {
          this.addHighlightRects(highlights, this.sharedGraphicalTakeoffFacade.activeOcrHighlightIndex());
        }
      });
  }

  private applyHighlights(highlights: OcrSearchHighlight[], activeIndex: number): void {
    // Compare content (not reference) to detect navigation vs. a new search.
    // The component creates a new array on every effect run, so reference equality is unreliable.
    const key = highlights.map((h) => h.boundingBox.join(',')).join('|');
    const isSameSearch = key === this._previousHighlightsKey;
    const previousActiveHighlight = isSameSearch ? this._previousActiveHighlight : null;

    this._previousHighlightsKey = key;
    this._previousActiveHighlight = activeIndex >= 0 ? (highlights[activeIndex] ?? null) : null;

    this.clearHighlights();

    if (!ActiveCanvas.backgroundCanvas?.backgroundImage || highlights.length === 0) {
      return;
    }

    this.addHighlightRects(highlights, activeIndex);

    if (activeIndex >= 0 && highlights[activeIndex]) {
      this.panToHighlight(highlights[activeIndex], previousActiveHighlight);
    }
  }

  private addHighlightRects(highlights: OcrSearchHighlight[], activeIndex: number): void {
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
        // Solid colors with multiply blend mode — blends against the drawing image pixels
        // so text remains visible (black × yellow = black) while background turns yellow.
        fill: isActive ? HIGHLIGHT_FILL_ACTIVE : HIGHLIGHT_FILL_DEFAULT,
        stroke: isActive ? HIGHLIGHT_STROKE_ACTIVE : HIGHLIGHT_STROKE_DEFAULT,
        strokeWidth: 1,
        globalCompositeOperation: 'multiply',
        selectable: false,
        evented: false,
        hasControls: false,
        hasBorders: false,
      }) as FabricSearchHighlight;

      rect.groupType = MiscFabricGroupType.ocrSearchHighlight;

      return rect;
    });

    ActiveCanvas.backgroundCanvas.add(...(rects as unknown as FabricObject[]));
    ActiveCanvas.backgroundCanvas.requestRenderAll();
  }

  private panToHighlight(
    highlight: OcrSearchHighlight,
    previousHighlight: OcrSearchHighlight | null,
  ): void {
    const [x1, y1, x2, y2] = highlight.boundingBox;
    const tl = this.calculate.getCanvasCoordsFromOcrCoords(x1, y1);
    const br = this.calculate.getCanvasCoordsFromOcrCoords(x2, y2);

    const centerX = (tl.x + br.x) / 2;
    const centerY = (tl.y + br.y) / 2;

    if (previousHighlight) {
      const [px1, py1, px2, py2] = previousHighlight.boundingBox;
      const ptl = this.calculate.getCanvasCoordsFromOcrCoords(px1, py1);
      const pbr = this.calculate.getCanvasCoordsFromOcrCoords(px2, py2);
      const prevCenterY = (ptl.y + pbr.y) / 2;

      const canvas = ActiveCanvas.backgroundCanvas;
      // Screen distance = canvas-coord delta × zoom (pan offset cancels out in the difference)
      const screenDist = Math.abs(centerY - prevCenterY) * canvas.getZoom();
      const threshold = (canvas.height ?? 0) * 0.1;

      if (screenDist < threshold) {
        return;
      }
    }

    const canvas = ActiveCanvas.backgroundCanvas;
    const zoom = canvas.getZoom();
    const panPoint = new fabric.Point(
      centerX * zoom - (canvas.width ?? 0) / 2,
      centerY * zoom - (canvas.height ?? 0) / 2,
    );

    ActiveCanvas.absolutePan(panPoint);
  }

  private clearHighlights(): void {
    if (!ActiveCanvas.backgroundCanvas) {
      return;
    }

    const toRemove = ActiveCanvas.backgroundCanvas
      .getObjects()
      .filter((obj) => 'groupType' in obj && (obj as any).groupType === MiscFabricGroupType.ocrSearchHighlight);

    if (toRemove.length > 0) {
      ActiveCanvas.backgroundCanvas.remove(...toRemove);
      ActiveCanvas.backgroundCanvas.requestRenderAll();
    }
  }
}
