import { TestBed } from '@angular/core/testing';
import { Drawing, FileBoundingBoxResult, FileCountResult } from '@hcworkspace/shared/estimating/drawings/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsAllTextSearchEffects } from './drawings-all-text-search.effects';
import { AllDrawingsTextSearchActions } from './text-search.actions';
import { drawingsQuery } from './drawings.selectors';

describe('DrawingsAllTextSearchEffects', () => {
  let actions$: Observable<any>;
  let drawingTextSearchService: DrawingTextSearchService;

  const DRAWING_1: Drawing = {
    id: 'drawing-1',
    estimateId: 'estimate-1',
    isNoDrawing: false,
  } as Drawing;

  const DRAWING_NO: Drawing = {
    id: 'drawing-no',
    estimateId: 'estimate-1',
    isNoDrawing: true,
  } as Drawing;

  const DRAWING_OTHER_ESTIMATE: Drawing = {
    id: 'drawing-other',
    estimateId: 'estimate-other',
    isNoDrawing: false,
  } as Drawing;

  beforeEach(() => {
    jest.resetAllMocks();

    drawingTextSearchService = MockService(DrawingTextSearchService, {
      countAllDrawings: jest.fn(),
      searchAllDrawings: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        DrawingsAllTextSearchEffects,
        { provide: DrawingTextSearchService, useValue: drawingTextSearchService },
        provideMockStore({
          selectors: [
            {
              selector: drawingsQuery.getAllActiveDrawings,
              value: [DRAWING_1, DRAWING_NO, DRAWING_OTHER_ESTIMATE],
            },
          ],
        }),
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('countAllDrawings$', () => {
    it('should dispatch countAllDrawingsSuccess when service call succeeds', (done) => {
      // Arrange
      const counts: FileCountResult[] = [{ drawingId: 'drawing-1', count: 3 }];
      (drawingTextSearchService.countAllDrawings as jest.Mock).mockReturnValue(of(counts));
      actions$ = of(AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'pipe' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.countAllDrawings$.subscribe((action) => {
        expect(action).toEqual(AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts }));
        done();
      });
    });

    it('should pass only non-isNoDrawing drawing ids matching estimateId to the service', (done) => {
      // Arrange
      (drawingTextSearchService.countAllDrawings as jest.Mock).mockReturnValue(of([]));
      actions$ = of(AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'pipe' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.countAllDrawings$.subscribe(() => {
        expect(drawingTextSearchService.countAllDrawings).toHaveBeenCalledWith(
          'estimate-1',
          'pipe',
          ['drawing-1'] // drawing-no (isNoDrawing) and drawing-other (different estimateId) excluded
        );
        done();
      });
    });

    it('should dispatch countAllDrawingsFailure when service call fails', (done) => {
      // Arrange
      const error = new Error('network error');
      (drawingTextSearchService.countAllDrawings as jest.Mock).mockReturnValue(throwError(() => error));
      actions$ = of(AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'pipe' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.countAllDrawings$.subscribe((action) => {
        expect(action).toEqual(AllDrawingsTextSearchActions.countAllDrawingsFailure({ error }));
        done();
      });
    });
  });

  describe('searchAllDrawings$', () => {
    it('should dispatch searchAllDrawingsSuccess when service call succeeds', (done) => {
      // Arrange
      const results: FileBoundingBoxResult[] = [
        { drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] },
      ];
      (drawingTextSearchService.searchAllDrawings as jest.Mock).mockReturnValue(of(results));
      actions$ = of(AllDrawingsTextSearchActions.searchAllDrawings({ estimateId: 'estimate-1', query: 'duct' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.searchAllDrawings$.subscribe((action) => {
        expect(action).toEqual(AllDrawingsTextSearchActions.searchAllDrawingsSuccess({ results }));
        done();
      });
    });

    it('should pass only non-isNoDrawing drawing ids matching estimateId to the service', (done) => {
      // Arrange
      (drawingTextSearchService.searchAllDrawings as jest.Mock).mockReturnValue(of([]));
      actions$ = of(AllDrawingsTextSearchActions.searchAllDrawings({ estimateId: 'estimate-1', query: 'duct' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.searchAllDrawings$.subscribe(() => {
        expect(drawingTextSearchService.searchAllDrawings).toHaveBeenCalledWith(
          'estimate-1',
          'duct',
          ['drawing-1'] // drawing-no (isNoDrawing) and drawing-other (different estimateId) excluded
        );
        done();
      });
    });

    it('should dispatch searchAllDrawingsFailure when service call fails', (done) => {
      // Arrange
      const error = new Error('timeout');
      (drawingTextSearchService.searchAllDrawings as jest.Mock).mockReturnValue(throwError(() => error));
      actions$ = of(AllDrawingsTextSearchActions.searchAllDrawings({ estimateId: 'estimate-1', query: 'duct' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.searchAllDrawings$.subscribe((action) => {
        expect(action).toEqual(AllDrawingsTextSearchActions.searchAllDrawingsFailure({ error }));
        done();
      });
    });
  });
});
