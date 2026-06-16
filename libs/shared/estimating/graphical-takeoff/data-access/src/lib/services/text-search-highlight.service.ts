import { effect, inject, Injectable, Injector } from '@angular/core';
import { TextSearchHighlight } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricSearchHighlight, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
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
export class TextSearchHighlightService {
  private readonly injector = inject(Injector);

  /** Active highlight from the previous effect run — used for the proximity-pan check. */
  private _previousActiveHighlight: TextSearchHighlight | null = null;
  /** Serialized form of the previous highlights array — used to detect a new search vs. navigation. */
  private _previousHighlightsKey: string | null = null;

  constructor(
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly calculate: Calculate
  ) {
    effect(
      () => {
        const highlights = this.sharedGraphicalTakeoffFacade.textSearchHighlights();
        const activeIndex = this.sharedGraphicalTakeoffFacade.activeTextHighlightIndex();
        this.sharedGraphicalTakeoffFacade.loadedDrawing(); // re-apply highlights after drawing reload (e.g. rotation)
        this.applyHighlights(highlights, activeIndex);
      },
      { injector: this.injector }
    );
  }

  private applyHighlights(highlights: TextSearchHighlight[], activeIndex: number): void {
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

  private addHighlightRects(highlights: TextSearchHighlight[], activeIndex: number): void {
    const polygons: FabricSearchHighlight[] = highlights.map((highlight, index) => {
      const boundingBox = highlight.boundingBox;
      const isActive = index === activeIndex;

      // Convert all 4 corners to canvas space.
      // getCanvasCoordsFromTextSearchCoords already applies the drawing rotation,
      // so no additional angle is needed on the shape — this correctly handles
      // arbitrary rotation angles, not just multiples of 90°.
      const points = [
        this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[0], boundingBox[1]),
        this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[2], boundingBox[3]),
        this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[4], boundingBox[5]),
        this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[6], boundingBox[7]),
      ];

      // Solid colors with multiply blend mode — blends against the drawing image pixels
      // so text remains visible (black × yellow = black) while background turns yellow.
      const polygon = new fabric.Polygon(points, {
        fill: isActive ? HIGHLIGHT_FILL_ACTIVE : HIGHLIGHT_FILL_DEFAULT,
        stroke: isActive ? HIGHLIGHT_STROKE_ACTIVE : HIGHLIGHT_STROKE_DEFAULT,
        strokeWidth: 1,
        globalCompositeOperation: 'multiply',
        selectable: false,
        evented: false,
        hasControls: false,
        hasBorders: false,
      }) as FabricSearchHighlight;

      polygon.groupType = MiscFabricGroupType.textSearchHighlight;

      return polygon;
    });

    ActiveCanvas.backgroundCanvas.add(...polygons);
    ActiveCanvas.backgroundCanvas.requestRenderAll();
  }

  private panToHighlight(highlight: TextSearchHighlight, previousHighlight: TextSearchHighlight | null): void {
    const { x: centerX, y: centerY } = this.getHighlightCentroid(highlight);

    if (previousHighlight) {
      const { y: prevCenterY } = this.getHighlightCentroid(previousHighlight);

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
      centerY * zoom - (canvas.height ?? 0) / 2
    );

    ActiveCanvas.absolutePan(panPoint);
  }

  /** Returns the centroid of all 4 corners mapped to canvas space. */
  private getHighlightCentroid(highlight: TextSearchHighlight): { x: number; y: number } {
    const boundingBox = highlight.boundingBox;
    const points = [
      this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[0], boundingBox[1]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[2], boundingBox[3]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[4], boundingBox[5]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(boundingBox[6], boundingBox[7]),
    ];
    return {
      x: points.reduce((sum, p) => sum + p.x, 0) / 4,
      y: points.reduce((sum, p) => sum + p.y, 0) / 4,
    };
  }

  private clearHighlights(): void {
    if (!ActiveCanvas.backgroundCanvas) {
      return;
    }

    const toRemove = ActiveCanvas.backgroundCanvas
      .getObjects()
      .filter((obj) => 'groupType' in obj && (obj as any).groupType === MiscFabricGroupType.textSearchHighlight);

    if (toRemove.length > 0) {
      ActiveCanvas.backgroundCanvas.remove(...toRemove);
      ActiveCanvas.backgroundCanvas.requestRenderAll();
    }
  }
}
