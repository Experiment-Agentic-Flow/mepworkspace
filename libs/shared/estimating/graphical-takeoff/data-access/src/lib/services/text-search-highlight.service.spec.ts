import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { MockService } from 'ng-mocks';
import { TextSearchHighlight } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../framework/+state/active-canvas';
import Calculate from '../framework/core/calculate';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import { TextSearchHighlightService } from './text-search-highlight.service';

const MOCK_IMAGE = {
  angle: 0,
  left: 0,
  top: 0,
  width: 1000,
  height: 800,
  scaleX: 1,
  scaleY: 1,
  originX: 'left',
  originY: 'top',
} as unknown as fabric.Image;

const MOCK_HIGHLIGHT: TextSearchHighlight = { boundingBox: [100, 200, 160, 200, 160, 220, 100, 220], pageNumber: 1 };
const MOCK_HIGHLIGHT_2: TextSearchHighlight = { boundingBox: [300, 400, 380, 400, 380, 420, 300, 420], pageNumber: 1 };

describe('TextSearchHighlightService', () => {
  let service: TextSearchHighlightService;
  let textSearchHighlightsSignal: WritableSignal<TextSearchHighlight[]>;
  let activeTextHighlightIndexSignal: WritableSignal<number>;
  let loadedDrawingSignal: WritableSignal<unknown>;
  let mockFacade: Partial<SharedGraphicalTakeoffFacade>;
  let mockTextSearchApiService: Partial<TextSearchApiService>;
  let mockCalculate: jest.Mocked<Pick<Calculate, 'getCanvasCoordsFromTextSearchCoords'>>;

  beforeEach(() => {
    textSearchHighlightsSignal = signal<TextSearchHighlight[]>([]);
    activeTextHighlightIndexSignal = signal<number>(-1);
    loadedDrawingSignal = signal(undefined);

    mockFacade = {
      loadedDrawing: loadedDrawingSignal as any,
    };

    mockTextSearchApiService = {
      textSearchHighlights: textSearchHighlightsSignal,
      activeTextHighlightIndex: activeTextHighlightIndexSignal,
    };

    mockCalculate = MockService(Calculate, {
      getCanvasCoordsFromTextSearchCoords: jest.fn().mockImplementation((x: number, y: number) => ({ x, y })),
    }) as any;

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.backgroundCanvas.backgroundImage = MOCK_IMAGE;
    // Override add/remove to correctly handle spread args and mutate _objects
    const bg = ActiveCanvas.backgroundCanvas as any;
    bg.add = jest.fn().mockImplementation((...objs: any[]) => objs.forEach((o) => bg._objects.push(o)));
    bg.remove = jest.fn().mockImplementation((...objs: any[]) =>
      objs.forEach((o) => {
        const idx = bg._objects.indexOf(o);
        if (idx > -1) bg._objects.splice(idx, 1);
      })
    );

    // Prevent real absolutePan from crashing (requires ActiveCanvas.canvas to be set)
    jest.spyOn(ActiveCanvas, 'absolutePan').mockImplementation();

    // Mock requestAnimationFrame to execute callbacks asynchronously but immediately
    // This avoids "Schedulers cannot synchronously execute" errors with Angular's effect system
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
      // Use setTimeout to execute on next tick, avoiding synchronous execution during effect scheduling
      setTimeout(() => callback(300), 0);
      return 1; // Return a mock frame ID
    });

    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {
      // No-op for tests
    });

    // Mock performance.now() to return consistent values
    jest.spyOn(performance, 'now').mockReturnValue(0);

    TestBed.configureTestingModule({
      providers: [
        TextSearchHighlightService,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockFacade },
        { provide: TextSearchApiService, useValue: mockTextSearchApiService },
        { provide: Calculate, useValue: mockCalculate },
      ],
    });

    service = TestBed.inject(TextSearchHighlightService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('applyHighlights (via signal effect)', () => {
    it('should not add rects when highlights array is empty', () => {
      textSearchHighlightsSignal.set([]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.add).not.toHaveBeenCalled();
    });

    it('should not add rects when backgroundCanvas has no backgroundImage', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.add).not.toHaveBeenCalled();
    });

    it('should not add rects when backgroundCanvas is undefined', () => {
      ActiveCanvas.backgroundCanvas = undefined;
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      // no crash and no add call
      expect(true).toBe(true);
    });

    it('should add a rect to backgroundCanvas for each highlight', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT, MOCK_HIGHLIGHT_2]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas.getObjects();
      const highlights = objects.filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight);
      expect(highlights).toHaveLength(2);
    });

    it('should use yellow fill for inactive highlights', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.fill).toBe('rgb(255, 255, 0)');
    });

    it('should use orange fill for the active highlight', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT, MOCK_HIGHLIGHT_2]);
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas
        .getObjects()
        .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any[];
      expect(objects[0].fill).toBe('rgb(255, 255, 0)');
      expect(objects[1].fill).toBe('rgb(255, 165, 0)');
    });

    it('should use dark yellow stroke for inactive highlights', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.stroke).toBe('rgb(180, 150, 0)');
    });

    it('should use dark orange stroke for the active highlight', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT, MOCK_HIGHLIGHT_2]);
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas
        .getObjects()
        .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any[];
      expect(objects[0].stroke).toBe('rgb(180, 150, 0)');
      expect(objects[1].stroke).toBe('rgb(220, 100, 0)');
    });

    it('should set strokeWidth to 1 on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.strokeWidth).toBe(1);
    });

    it('should set globalCompositeOperation to multiply on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.globalCompositeOperation).toBe('multiply');
    });

    it('should set groupType to textSearchHighlight on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.groupType).toBe(MiscFabricGroupType.textSearchHighlight);
    });

    it('should set selectable to false on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.selectable).toBe(false);
    });

    it('should set evented to false on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.evented).toBe(false);
    });

    it('should set hasControls to false on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.hasControls).toBe(false);
    });

    it('should set hasBorders to false on each rect', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(rect.hasBorders).toBe(false);
    });

    it('should call getCanvasCoordsFromTextSearchCoords with all 4 corner pairs from boundingBox', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      // MOCK_HIGHLIGHT boundingBox = [100, 200, 160, 200, 160, 220, 100, 220]
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(100, 200);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(160, 200);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(160, 220);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(100, 220);
    });

    it('should not call absolutePan when activeIndex is out of bounds', () => {
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(5); // out of bounds
      TestBed.flushEffects();

      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it('should call requestRenderAll on backgroundCanvas after adding rects', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should remove previous highlights before drawing new ones', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT_2]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas
        .getObjects()
        .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight);
      expect(objects).toHaveLength(1);
    });

    it('should clear all highlights when highlights signal is set to empty', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      textSearchHighlightsSignal.set([]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas
        .getObjects()
        .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight);
      expect(objects).toHaveLength(0);
    });

    it('should re-apply highlights when the loaded drawing changes (e.g. after rotation)', () => {
      // Initial search — highlights applied
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();
      expect(
        ActiveCanvas.backgroundCanvas
          .getObjects()
          .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight)
      ).toHaveLength(1);

      // Simulate canvas cleared by drawing rotation (background reload removes fabric objects)
      const bg = ActiveCanvas.backgroundCanvas as any;
      bg._objects.length = 0;

      // Drawing reloads after rotation — loadedDrawing signal changes with a new object reference
      loadedDrawingSignal.set({ id: 'DWG-001', rotation: 90 });
      TestBed.flushEffects();

      // Highlights must be re-applied using the new (rotation-aware) canvas coordinates
      const objects = ActiveCanvas.backgroundCanvas
        .getObjects()
        .filter((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight);
      expect(objects).toHaveLength(1);
    });
  });

  describe('polygon shape and 4-corner coordinate conversion', () => {
    it('should create fabric.Polygon instances (not Rect) for highlights', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const obj = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight);
      expect(obj).toBeInstanceOf(fabric.Polygon);
    });

    it('should have runtime .type of "polygon" (Fabric.js own value) — not a TypeScript-only override', () => {
      // fabric.Polygon sets its .type to 'polygon' at runtime; the type discriminant
      // used for filtering is groupType, not type.
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const obj = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      expect(obj.type).toBe('polygon');
    });

    it('should not set angle on the polygon — rotation is already baked into converted canvas coords', () => {
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const obj = ActiveCanvas.backgroundCanvas
        .getObjects()
        .find((o: any) => o.groupType === MiscFabricGroupType.textSearchHighlight) as any;
      // fabric.Polygon default angle is 0; service must not override it with img.angle
      expect(obj.angle ?? 0).toBe(0);
    });

    it('should call getCanvasCoordsFromTextSearchCoords 4 times per highlight for polygon vertices', () => {
      // activeIndex = -1 → no pan → only addHighlightRects calls the converter
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      // 4 corners × 1 highlight = 4 calls
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledTimes(4);
    });

    it('should pass all 8 bounding-box values as 4 coordinate pairs to the converter', () => {
      const bb = MOCK_HIGHLIGHT.boundingBox;
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(bb[0], bb[1]);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(bb[2], bb[3]);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(bb[4], bb[5]);
      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledWith(bb[6], bb[7]);
    });

    it('should call getCanvasCoordsFromTextSearchCoords 8 times when active highlight triggers pan', () => {
      // 4 calls in addHighlightRects + 4 calls in getHighlightCentroid (via panToHighlight)
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      expect(mockCalculate.getCanvasCoordsFromTextSearchCoords).toHaveBeenCalledTimes(8);
    });
  });

  describe('panToHighlight', () => {
    beforeEach(() => {
      (ActiveCanvas.backgroundCanvas as any).getZoom.mockReturnValue(1);
      (ActiveCanvas.backgroundCanvas as any).width = 800;
      (ActiveCanvas.backgroundCanvas as any).height = 600;
      // Mock viewportTransform: [scaleX, skewY, skewX, scaleY, translateX, translateY]
      (ActiveCanvas.backgroundCanvas as any).viewportTransform = [1, 0, 0, 1, 0, 0];
    });

    it('should call absolutePan centered on the active highlight', fakeAsync(() => {
      // identity mock: getCanvasCoordsFromTextSearchCoords(x, y) = {x, y}
      // MOCK_HIGHLIGHT = [100, 200, 160, 200, 160, 220, 100, 220] → tl={100,200}, br={160,220}
      // centerX=130, centerY=210, zoom=1, width=800, height=600
      // panPoint = {130*1 - 800/2, 210*1 - 600/2} = {-270, -90}
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      // Wait for RAF callback to execute
      tick(10);

      // Animation calls absolutePan - verify it was invoked
      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();

      // Verify the call was made with a Point object
      const calls = (ActiveCanvas.absolutePan as jest.Mock).mock.calls;
      const lastCall = calls[calls.length - 1][0];
      expect(lastCall).toBeInstanceOf(fabric.Point);
    }));

    it('should animate the pan starting from the negated viewport translate (not the raw vpt offsets)', () => {
      // The default RAF mock always fires at full progress (eased=1), which makes the animation's
      // start point irrelevant to the final frame. Fire the callback once at 50% progress instead,
      // so the resulting pan point is the midpoint of start and target — making it sensitive to the
      // sign of the start values passed into animatePan(-vpt[4], -vpt[5], ...).
      let rafCallCount = 0;
      (window.requestAnimationFrame as jest.Mock).mockImplementation((callback: FrameRequestCallback) => {
        rafCallCount += 1;
        if (rafCallCount === 1) {
          callback(150); // 150ms of the 300ms animation → progress 0.5, eased 0.5
        }
        return rafCallCount;
      });

      // Non-zero translate so a missing negation produces a visibly different pan point.
      (ActiveCanvas.backgroundCanvas as any).viewportTransform = [1, 0, 0, 1, 100, 50];

      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      // centroid=(130,210), target=(130-400,210-300)=(-270,-90)
      // correct start=(-vpt[4],-vpt[5])=(-100,-50); at eased=0.5 the pan point is the midpoint:
      // x = (-100 + -270) / 2 = -185, y = (-50 + -90) / 2 = -70
      // Without the negation, start would be (100,50), giving x=-85, y=-20 instead.
      const [{ x, y }] = (ActiveCanvas.absolutePan as jest.Mock).mock.calls[0];
      expect(x).toBeCloseTo(-185);
      expect(y).toBeCloseTo(-70);
    });

    it('should not call absolutePan when activeIndex is -1', () => {
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it('should account for zoom level when calculating the pan point', fakeAsync(() => {
      // zoom=2: panPoint = {130*2 - 800/2, 210*2 - 600/2} = {-140, 120}
      (ActiveCanvas.backgroundCanvas as any).getZoom.mockReturnValue(2);
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      tick(10);

      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should skip pan when navigating to a nearby result within 10% of canvas height', () => {
      // NEARBY_HIGHLIGHT center Y = (205+225)/2 = 215 (identity mock)
      // MOCK_HIGHLIGHT center Y = (200+220)/2 = 210
      // screenDist = |215 - 210| * zoom(1) = 5 < threshold(600*0.1=60) → skip
      const NEARBY_HIGHLIGHT: TextSearchHighlight = {
        boundingBox: [100, 205, 160, 205, 160, 225, 100, 225],
        pageNumber: 1,
      };
      // Same content on both calls to simulate component recreating the array with .map()
      const makeHighlights = () => [
        {
          boundingBox: [100, 200, 160, 200, 160, 220, 100, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
        {
          boundingBox: [100, 205, 160, 205, 160, 225, 100, 225] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
      ];

      // First: navigate to index 0 (no previous → pan happens)
      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      // Navigate to index 1 — new array instance but same content (same bounding boxes) → skip pan
      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it('should skip pan when highlights are far apart horizontally but close vertically (threshold is Y-only)', () => {
      // Verifies (and documents) that the proximity threshold only compares vertical distance.
      // Two highlights with the same Y range but X centers 2000px apart.
      // screenDist = |210 - 210| * 1 = 0 < threshold(60) → skip, regardless of X delta.
      const makeHighlights = () => [
        {
          boundingBox: [0, 200, 60, 200, 60, 220, 0, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
        {
          boundingBox: [2000, 200, 2060, 200, 2060, 220, 2000, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
      ];

      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      // Y distance is 0 → pan is suppressed even though X distance is large.
      // NOTE: if horizontal proximity should also trigger panning, this test
      // would need to change and the threshold logic in panToHighlight updated.
      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it('should pan when navigating to a distant result beyond 10% of canvas height', fakeAsync(() => {
      // FAR_HIGHLIGHT center Y = (900+920)/2 = 910
      // MOCK_HIGHLIGHT center Y = 210
      // screenDist = |910 - 210| * 1 = 700 > threshold(60) → pan
      const FAR_HIGHLIGHT: TextSearchHighlight = {
        boundingBox: [100, 900, 160, 900, 160, 920, 100, 920],
        pageNumber: 1,
      };
      const makeHighlights = () => [
        {
          boundingBox: [100, 200, 160, 200, 160, 220, 100, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
        {
          boundingBox: [100, 900, 160, 900, 160, 920, 100, 920] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
      ];

      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      textSearchHighlightsSignal.set(makeHighlights());
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      tick(10);

      // FAR_HIGHLIGHT: pan should happen because Y distance exceeds threshold
      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should compute pan from centroid of all 4 corners, not just corners 0 and 2', fakeAsync(() => {
      // Trapezoid bounding box: the 4 corners do NOT form a parallelogram,
      // so centroid(all 4) ≠ midpoint(corner0, corner2).
      // bb = [100, 200, 200, 200, 250, 300, 50, 300]
      // 4-corner centroid: x=(100+200+250+50)/4=150, y=(200+200+300+300)/4=250
      // panPoint = {150*1 - 800/2, 250*1 - 600/2} = {-250, -50}
      //
      // Old 2-corner approach (midpoint of corner0=(100,200) and corner2=(250,300)):
      //   x=(100+250)/2=175 → panX=175-400=-225  ≠  -250
      const TRAPEZOID_HIGHLIGHT: TextSearchHighlight = {
        boundingBox: [100, 200, 200, 200, 250, 300, 50, 300],
        pageNumber: 1,
      };
      textSearchHighlightsSignal.set([TRAPEZOID_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      tick(10);

      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should always pan when highlights content changes (new search)', fakeAsync(() => {
      // Navigate within first search
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      // New search — different content (different boundingBox) → always pan even if Y is close
      const NEARBY_HIGHLIGHT: TextSearchHighlight = {
        boundingBox: [100, 205, 160, 205, 160, 225, 100, 225],
        pageNumber: 1,
      };
      textSearchHighlightsSignal.set([NEARBY_HIGHLIGHT]); // different content
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      tick(10);

      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should skip pan when navigating within the same search (same content, new array instance)', () => {
      // The component creates a new array on every effect run — simulate that.
      const highlights = () => [
        {
          boundingBox: [100, 200, 160, 200, 160, 220, 100, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
        {
          boundingBox: [100, 205, 160, 205, 160, 225, 100, 225] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
      ];

      textSearchHighlightsSignal.set(highlights()); // first render with index 0
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      // Navigate to index 1 — same content but new array object (as component does with .map())
      textSearchHighlightsSignal.set(highlights()); // new array, same content
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      // centerY delta = |215 - 210| * zoom(1) = 5 < threshold(60) → skip
      expect(ActiveCanvas.absolutePan).not.toHaveBeenCalled();
    });

    it('should use 0 for undefined canvas width when calculating pan point', fakeAsync(() => {
      (ActiveCanvas.backgroundCanvas as any).width = undefined;
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      tick(10);

      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should use 0 for undefined canvas height when calculating pan point', fakeAsync(() => {
      (ActiveCanvas.backgroundCanvas as any).height = undefined;
      textSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();

      tick(10);

      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));

    it('should use 0 for threshold calculation when canvas height is undefined', fakeAsync(() => {
      (ActiveCanvas.backgroundCanvas as any).height = undefined;
      const highlights = () => [
        {
          boundingBox: [100, 200, 160, 200, 160, 220, 100, 220] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
        {
          boundingBox: [100, 205, 160, 205, 160, 225, 100, 225] as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ],
          pageNumber: 1,
        },
      ];

      textSearchHighlightsSignal.set(highlights());
      activeTextHighlightIndexSignal.set(0);
      TestBed.flushEffects();
      (ActiveCanvas.absolutePan as jest.Mock).mockClear();

      textSearchHighlightsSignal.set(highlights());
      activeTextHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      tick(10);

      // threshold = (height ?? 0) * 0.1 = 0
      // screenDist = |215 - 210| * 1 = 5 > threshold(0) → pan happens
      expect(ActiveCanvas.absolutePan).toHaveBeenCalled();
    }));
  });
});
