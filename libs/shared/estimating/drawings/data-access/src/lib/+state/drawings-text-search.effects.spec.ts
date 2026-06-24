import { TestBed } from '@angular/core/testing';
import { FileSearchMatch, FileTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsTextSearchEffects } from './drawings-text-search.effects';
import { TextSearchActions } from './text-search.actions';

describe('DrawingsTextSearchEffects', () => {
  let actions$: Observable<any>;
  let drawingTextSearchService: DrawingTextSearchService;

  beforeEach(() => {
    jest.resetAllMocks();

    drawingTextSearchService = MockService(DrawingTextSearchService, {
      searchDrawing: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        DrawingsTextSearchEffects,
        { provide: DrawingTextSearchService, useValue: drawingTextSearchService },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('searchDrawing$', () => {
    it('should dispatch searchDrawingSuccess with mapped matches when service call succeeds', (done) => {
      // Arrange
      const serviceResults: FileTextSearchResult[] = [
        { fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] },
        { fileKey: 'path/to/drawing.png', boundingBox: [50, 60, 150, 80] },
      ];
      (drawingTextSearchService.searchDrawing as jest.Mock).mockReturnValue(of(serviceResults));
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', query: 'pipe' })
      );
      const effects = TestBed.inject(DrawingsTextSearchEffects);

      const expectedMatches: FileSearchMatch[] = [
        { drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] },
        { drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [50, 60, 150, 80] },
      ];

      // Act & Assert
      effects.searchDrawing$.subscribe((action) => {
        expect(action).toEqual(
          TextSearchActions.searchDrawingSuccess({ drawingId: 'drawing-1', matches: expectedMatches })
        );
        done();
      });
    });

    it('should call the service with the fileKey and query from the action', (done) => {
      // Arrange
      (drawingTextSearchService.searchDrawing as jest.Mock).mockReturnValue(of([]));
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', query: 'duct' })
      );
      const effects = TestBed.inject(DrawingsTextSearchEffects);

      // Act & Assert
      effects.searchDrawing$.subscribe(() => {
        expect(drawingTextSearchService.searchDrawing).toHaveBeenCalledWith('path/to/drawing.png', 'duct');
        done();
      });
    });

    it('should dispatch searchDrawingSuccess with empty matches when service returns no results', (done) => {
      // Arrange
      (drawingTextSearchService.searchDrawing as jest.Mock).mockReturnValue(of([]));
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', query: 'xyz' })
      );
      const effects = TestBed.inject(DrawingsTextSearchEffects);

      // Act & Assert
      effects.searchDrawing$.subscribe((action) => {
        expect(action).toEqual(
          TextSearchActions.searchDrawingSuccess({ drawingId: 'drawing-1', matches: [] })
        );
        done();
      });
    });

    it('should dispatch searchDrawingFailure when service call fails', (done) => {
      // Arrange
      const error = new Error('network error');
      (drawingTextSearchService.searchDrawing as jest.Mock).mockReturnValue(throwError(() => error));
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', query: 'pipe' })
      );
      const effects = TestBed.inject(DrawingsTextSearchEffects);

      // Act & Assert
      effects.searchDrawing$.subscribe((action) => {
        expect(action).toEqual(TextSearchActions.searchDrawingFailure({ error }));
        done();
      });
    });

    it('should correlate each result with the drawingId from the action', (done) => {
      // Arrange
      const serviceResults: FileTextSearchResult[] = [
        { fileKey: 'path/drawing-2.png', boundingBox: [0, 0, 10, 10] },
      ];
      (drawingTextSearchService.searchDrawing as jest.Mock).mockReturnValue(of(serviceResults));
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId: 'drawing-2', fileKey: 'path/drawing-2.png', query: 'valve' })
      );
      const effects = TestBed.inject(DrawingsTextSearchEffects);

      // Act & Assert
      effects.searchDrawing$.subscribe((action) => {
        expect(action.type).toBe(TextSearchActions.searchDrawingSuccess.type);
        const successAction = action as ReturnType<typeof TextSearchActions.searchDrawingSuccess>;
        expect(successAction.matches.every((m) => m.drawingId === 'drawing-2')).toBe(true);
        done();
      });
    });
  });
});
