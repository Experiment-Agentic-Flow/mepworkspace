import { effect, inject, Injectable, Injector } from '@angular/core';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { TextSearchHighlight } from '@hcworkspace/shared/estimating/text-search/model';
import { FabricSearchHighlight, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../framework/+state/active-canvas';
import Calculate from '../framework/core/calculate';

const HIGHLIGHT_FILL_DEFAULT = 'rgb(255, 255, 0)'; // yellow
const HIGHLIGHT_FILL_ACTIVE = 'rgb(255, 165, 0)'; // orange
const HIGHLIGHT_STROKE_DEFAULT = 'rgb(180, 150, 0)'; // dark yellow
const HIGHLIGHT_STROKE_ACTIVE = 'rgb(220, 100, 0)'; // dark orange
const VIEWPORT_MARGIN_PX = 50;
const PAN_THRESHOLD_RATIO = 0.1;
const PAN_ANIMATION_DURATION_MS = 300;

@Injectable({
  providedIn: 'root',
})
export class TextSearchHighlightService {
  private readonly injector = inject(Injector);

  /** Active highlight from the previous effect run — used for the proximity-pan check. */
  private _previousActiveHighlight: TextSearchHighlight | null = null;
  /** Serialized form of the previous highlights array — used to detect a new search vs. navigation. */
  private _previousHighlightsKey: string | null = null;
  /** Animation frame ID for cancellation on destroy. */
  private _panAnimationId: number | null = null;

  constructor(
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly textSearchApiService: TextSearchApiService,
    private readonly calculate: Calculate
  ) {
    effect(
      () => {
        const highlights = this.textSearchApiService.textSearchHighlights();
        const activeIndex = this.textSearchApiService.activeTextHighlightIndex();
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

    try {
      this.addHighlightRects(highlights, activeIndex);

      if (activeIndex >= 0 && highlights[activeIndex]) {
        this.panToHighlight(highlights[activeIndex], previousActiveHighlight, isSameSearch);
      }
    } catch (error) {
      console.error('[TextSearchHighlight] Failed to apply highlights', error);
      this.clearHighlights();
    }
  }

  private addHighlightRects(highlights: TextSearchHighlight[], activeIndex: number): void {
    const polygons: FabricSearchHighlight[] = highlights.map((highlight, index) => {
      const isActive = index === activeIndex;

      // Convert all 4 corners to canvas space.
      // getCanvasCoordsFromTextSearchCoords already applies the drawing rotation,
      // so no additional angle is needed on the shape — this correctly handles
      // arbitrary rotation angles, not just multiples of 90°.
      const points = this.getHighlightCanvasPoints(highlight);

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

  private panToHighlight(
    highlight: TextSearchHighlight,
    previousActiveHighlight: TextSearchHighlight | null,
    isSameSearch: boolean
  ): void {
    const canvas = ActiveCanvas.backgroundCanvas;
    const zoom = canvas.getZoom();
    const canvasWidth = canvas.width ?? 0;
    const canvasHeight = canvas.height ?? 0;

    // Calculate highlight centroid in canvas coordinates
    const { x: centerX, y: centerY } = this.getHighlightCentroid(highlight);

    // Convert highlight center to screen coordinates
    const vpt = canvas.viewportTransform; // [scaleX, skewY, skewX, scaleY, translateX, translateY]
    const screenX = centerX * zoom + vpt[4];
    const screenY = centerY * zoom + vpt[5];

    // Define viewport bounds in screen space (0,0 to canvas.width, canvas.height)
    const margin = VIEWPORT_MARGIN_PX; // Comfortable padding in pixels from viewport edges
    const isVisible =
      screenX >= margin && screenX <= canvasWidth - margin && screenY >= margin && screenY <= canvasHeight - margin;

    // Pan logic:
    // 1. If new search: always pan to show the first result
    // 2. If first activation (no previous): always pan
    // 3. If navigating within same search:
    //    - If not visible: pan to bring it into view
    //    - If visible but far from previous: pan
    //    - If visible and close to previous: skip pan
    let shouldPan = false;

    if (!isSameSearch) {
      // New search: always pan to show the first result
      shouldPan = true;
    } else if (!previousActiveHighlight) {
      // First activation in this search: always pan
      shouldPan = true;
    } else if (!isVisible) {
      // Navigating and not visible: pan to bring into view
      shouldPan = true;
    } else {
      // Navigating, same search, and visible: only pan if far from previous
      const prevCenter = this.getHighlightCentroid(previousActiveHighlight);
      const prevScreenY = prevCenter.y * zoom + vpt[5];
      const threshold = (canvasHeight ?? 0) * PAN_THRESHOLD_RATIO; // 10% of viewport height
      const screenDist = Math.abs(screenY - prevScreenY);
      shouldPan = screenDist > threshold;
    }

    if (!shouldPan) {
      return;
    }

    // Calculate target pan position to center the highlight
    const targetPanPoint = new fabric.Point(centerX * zoom - canvasWidth / 2, centerY * zoom - canvasHeight / 2);

    // Negate vpt[4]/vpt[5] back to point space so absolutePan/animatePan don't jump to a mirrored position on frame 1.
    this.animatePan(-vpt[4], -vpt[5], targetPanPoint.x, targetPanPoint.y, PAN_ANIMATION_DURATION_MS);
  }

  /**
   * Smoothly animates viewport pan from current position to target position
   * @param startX Current pan X position
   * @param startY Current pan Y position
   * @param targetX Target pan X position
   * @param targetY Target pan Y position
   * @param duration Animation duration in milliseconds
   */
  private animatePan(startX: number, startY: number, targetX: number, targetY: number, duration: number): void {
    // Cancel any ongoing animation
    if (this._panAnimationId !== null) {
      cancelAnimationFrame(this._panAnimationId);
    }

    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-in-out cubic easing for smoother acceleration and deceleration
      const eased = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const currentX = startX + (targetX - startX) * eased;
      const currentY = startY + (targetY - startY) * eased;

      ActiveCanvas.absolutePan(new fabric.Point(currentX, currentY));

      if (progress < 1) {
        this._panAnimationId = requestAnimationFrame(animate);
      } else {
        this._panAnimationId = null;
      }
    };

    this._panAnimationId = requestAnimationFrame(animate);
  }

  /** Returns the centroid of all 4 corners mapped to canvas space. */
  private getHighlightCentroid(highlight: TextSearchHighlight): { x: number; y: number } {
    const points = this.getHighlightCanvasPoints(highlight);
    return {
      x: points.reduce((sum, p) => sum + p.x, 0) / 4,
      y: points.reduce((sum, p) => sum + p.y, 0) / 4,
    };
  }

  /** Converts all 4 text bounding-box corners to canvas-space points. */
  private getHighlightCanvasPoints(highlight: TextSearchHighlight): { x: number; y: number }[] {
    const bb = highlight.boundingBox;
    return [
      this.calculate.getCanvasCoordsFromTextSearchCoords(bb[0], bb[1]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(bb[2], bb[3]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(bb[4], bb[5]),
      this.calculate.getCanvasCoordsFromTextSearchCoords(bb[6], bb[7]),
    ];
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
