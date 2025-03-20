import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareApiService } from './drawing-compare-api.service';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

describe('DrawingCompareApiService', () => {
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(() => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      activeContext: signal(null),
      drawingCompareConfig: signal(null),
      closeContext: jest.fn(),
      manualAlignStep2: jest.fn(),
      setDrawingCompareMode: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        DrawingCompareApiService,
        provideMockStore({}),
        { provide: DrawingCompareFacade, useValue: drawingCompareFacade },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('drawingCompareMode$', () => {
    it('should return drawing compare mode', () => {
      drawingCompareFacade.drawingCompareMode$ = of(true);
      const subject = TestBed.inject(DrawingCompareApiService);
      let toggle: boolean = false;
      subject.drawingCompareMode$.subscribe((value) => (toggle = value));

      expect(toggle).toEqual(true);
    });
  });

  describe('setDrawingCompareMode', () => {
    it('should call set drawing compare mode', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareMode(true);

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });
  });

  describe('isAlignmentInProgress', () => {
    it('should return true if config is defined', () => {
      const config = signal<DrawingCompareConfig>(null);
      jest.spyOn(drawingCompareFacade, 'drawingCompareConfig').mockImplementation(config);

      const subject = TestBed.inject(DrawingCompareApiService);
      expect(subject.isAlignmentInProgress()).toEqual(false);

      config.set({} as DrawingCompareConfig);
      expect(subject.isAlignmentInProgress()).toEqual(true);
    });
  });

  describe('setNextManualAlignStep', () => {
    it('should call manual align step 2 if in step 1', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
      const subject = TestBed.inject(DrawingCompareApiService);

      subject.setNextManualAlignStep();

      expect(drawingCompareFacade.manualAlignStep2).toHaveBeenCalled();
    });

    it('should call closeContext if in step 2', () => {
      const drawingCompareFacade = TestBed.inject(DrawingCompareFacade);
      drawingCompareFacade.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep2 });
      const subject = TestBed.inject(DrawingCompareApiService);

      subject.setNextManualAlignStep();

      expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
    });
  });
});
