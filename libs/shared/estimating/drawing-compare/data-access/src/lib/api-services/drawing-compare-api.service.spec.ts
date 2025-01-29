import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareApiService } from './drawing-compare-api.service';

describe('DrawingCompareApiService', () => {
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(() => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      setDrawingCompareMode: jest.fn(),
      closeContext: jest.fn(),
      manualAlignStep1: jest.fn(),
      manualAlignStep2: jest.fn(),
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

  describe('manualAlignStep1', () => {
    it('should call manual align step 1', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.manualAlignStep1();

      expect(drawingCompareFacade.manualAlignStep1).toHaveBeenCalled();
    });
  });

  describe('manualAlignStep2', () => {
    it('should call manual align step 2', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.manualAlignStep2();

      expect(drawingCompareFacade.manualAlignStep2).toHaveBeenCalled();
    });
  });

  describe('closeContext', () => {
    it('should call close context', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.closeContext();

      expect(drawingCompareFacade.closeContext).toHaveBeenCalled();
    });
  });
});
