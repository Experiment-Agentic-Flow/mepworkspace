import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { DrawingCompareFacade } from '../+state/drawing-compare.facade';
import { DrawingCompareApiService } from './drawing-compare-api.service';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('DrawingCompareApiService', () => {
  let drawingCompareFacade: DrawingCompareFacade;

  beforeEach(() => {
    drawingCompareFacade = MockService(DrawingCompareFacade, {
      setDrawingCompareAlignmentMode: jest.fn(),
      setDrawingCompareMode: jest.fn(),
      setDrawingCompareConfig: jest.fn(),
    });

    jest.spyOn(drawingCompareFacade, 'toggleNewVersionOverlay');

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

  describe('setDrawingCompareAlignmentMode', () => {
    it('should call drawing compare facade to set the alignment mode', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareAlignmentMode(DrawingCompareContextType.Setup);

      expect(drawingCompareFacade.setDrawingCompareAlignmentMode).toHaveBeenCalledWith(DrawingCompareContextType.Setup);
    });
  });

  describe('setDrawingCompareMode', () => {
    it('should call set drawing compare mode', () => {
      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareMode(true);

      expect(drawingCompareFacade.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });
  });

  describe('setDrawingCompareConfig', () => {
    it('should call set drawing compare config', () => {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: {id: 'drawing1'} as Drawing,
        revisedDrawing: {id: 'drawing2'} as Drawing,
        realignMode: true
      }

      const subject = TestBed.inject(DrawingCompareApiService);
      subject.setDrawingCompareConfig(drawingCompareConfig);

      expect(drawingCompareFacade.setDrawingCompareConfig).toHaveBeenCalledWith(drawingCompareConfig);
    });
  });
});
