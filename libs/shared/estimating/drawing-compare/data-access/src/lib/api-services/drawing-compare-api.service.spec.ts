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
      manualAlignNext: jest.fn(),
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

  describe('manualAlignNext', () => {
    it('should call manual align next', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.manualAlignNext();

      expect(drawingCompareFacade.manualAlignNext).toHaveBeenCalled();
    });
  });
});
