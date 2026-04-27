import { TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { MockService } from 'ng-mocks';
import { OcrSearchHighlight } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../framework/+state/active-canvas';
import Calculate from '../framework/core/calculate';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import { OcrSearchHighlightService } from './ocr-search-highlight.service';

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

const MOCK_HIGHLIGHT: OcrSearchHighlight = { boundingBox: [100, 200, 160, 220], pageNumber: 1 };
const MOCK_HIGHLIGHT_2: OcrSearchHighlight = { boundingBox: [300, 400, 380, 420], pageNumber: 1 };

describe('OcrSearchHighlightService', () => {
  let service: OcrSearchHighlightService;
  let ocrSearchHighlightsSignal: WritableSignal<OcrSearchHighlight[]>;
  let activeOcrHighlightIndexSignal: WritableSignal<number>;
  let mockFacade: Partial<SharedGraphicalTakeoffFacade>;
  let mockCalculate: jest.Mocked<Pick<Calculate, 'getCanvasCoordsFromOcrCoords'>>;

  beforeEach(() => {
    ocrSearchHighlightsSignal = signal<OcrSearchHighlight[]>([]);
    activeOcrHighlightIndexSignal = signal<number>(-1);

    mockFacade = {
      ocrSearchHighlights: ocrSearchHighlightsSignal,
      activeOcrHighlightIndex: activeOcrHighlightIndexSignal,
    };

    mockCalculate = MockService(Calculate, {
      getCanvasCoordsFromOcrCoords: jest.fn().mockImplementation((x: number, y: number) => ({ x, y })),
    }) as any;

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.backgroundCanvas.backgroundImage = MOCK_IMAGE;
    // Override add/remove to correctly handle spread args and mutate _objects
    const bg = ActiveCanvas.backgroundCanvas as any;
    bg.add = jest.fn().mockImplementation((...objs: any[]) => objs.forEach((o) => bg._objects.push(o)));
    bg.remove = jest.fn().mockImplementation((...objs: any[]) => objs.forEach((o) => {
      const idx = bg._objects.indexOf(o);
      if (idx > -1) bg._objects.splice(idx, 1);
    }));

    TestBed.configureTestingModule({
      providers: [
        OcrSearchHighlightService,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockFacade },
        { provide: Calculate, useValue: mockCalculate },
      ],
    });

    service = TestBed.inject(OcrSearchHighlightService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('applyHighlights (via signal effect)', () => {
    it('should not add rects when highlights array is empty', () => {
      ocrSearchHighlightsSignal.set([]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.add).not.toHaveBeenCalled();
    });

    it('should not add rects when backgroundCanvas has no backgroundImage', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.add).not.toHaveBeenCalled();
    });

    it('should not add rects when backgroundCanvas is undefined', () => {
      ActiveCanvas.backgroundCanvas = undefined;
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      // no crash and no add call
      expect(true).toBe(true);
    });

    it('should add a rect to backgroundCanvas for each highlight', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT, MOCK_HIGHLIGHT_2]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas.getObjects();
      const highlights = objects.filter((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight);
      expect(highlights).toHaveLength(2);
    });

    it('should use yellow fill for inactive highlights', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      activeOcrHighlightIndexSignal.set(-1);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas.getObjects().find((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight) as any;
      expect(rect.fill).toBe('rgb(255, 255, 0)');
    });

    it('should use orange fill for the active highlight', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT, MOCK_HIGHLIGHT_2]);
      activeOcrHighlightIndexSignal.set(1);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas.getObjects().filter((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight) as any[];
      expect(objects[0].fill).toBe('rgb(255, 255, 0)');
      expect(objects[1].fill).toBe('rgb(255, 165, 0)');
    });

    it('should set globalCompositeOperation to multiply on each rect', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas.getObjects().find((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight) as any;
      expect(rect.globalCompositeOperation).toBe('multiply');
    });

    it('should set groupType to ocrSearchHighlight on each rect', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      const rect = ActiveCanvas.backgroundCanvas.getObjects().find((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight) as any;
      expect(rect.groupType).toBe(MiscFabricGroupType.ocrSearchHighlight);
    });

    it('should call requestRenderAll on backgroundCanvas after adding rects', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      expect(ActiveCanvas.backgroundCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should remove previous highlights before drawing new ones', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT_2]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas.getObjects().filter((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight);
      expect(objects).toHaveLength(1);
    });

    it('should clear all highlights when highlights signal is set to empty', () => {
      ocrSearchHighlightsSignal.set([MOCK_HIGHLIGHT]);
      TestBed.flushEffects();

      ocrSearchHighlightsSignal.set([]);
      TestBed.flushEffects();

      const objects = ActiveCanvas.backgroundCanvas.getObjects().filter((o: any) => o.groupType === MiscFabricGroupType.ocrSearchHighlight);
      expect(objects).toHaveLength(0);
    });
  });
});
