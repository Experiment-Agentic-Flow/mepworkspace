import { TestBed } from '@angular/core/testing';
import { FileCountResult } from '@hcworkspace/shared/estimating/drawings/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsAllTextSearchEffects } from './drawings-all-text-search.effects';
import { AllDrawingsTextSearchActions } from './text-search.actions';

describe('DrawingsAllTextSearchEffects', () => {
  let actions$: Observable<any>;
  let drawingTextSearchService: DrawingTextSearchService;

  beforeEach(() => {
    jest.resetAllMocks();

    drawingTextSearchService = MockService(DrawingTextSearchService, {
      countAllDrawings: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        DrawingsAllTextSearchEffects,
        { provide: DrawingTextSearchService, useValue: drawingTextSearchService },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('countAllDrawings$', () => {
    it('should dispatch countAllDrawingsSuccess when service call succeeds', (done) => {
      // Arrange
      const counts: FileCountResult[] = [{ fileKey: 'path/to/drawing-1.png', count: 3 }];
      (drawingTextSearchService.countAllDrawings as jest.Mock).mockReturnValue(of(counts));
      actions$ = of(AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'pipe' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.countAllDrawings$.subscribe((action) => {
        expect(action).toEqual(AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts }));
        done();
      });
    });

    it('should call the service with the estimateId and query from the action', (done) => {
      // Arrange
      (drawingTextSearchService.countAllDrawings as jest.Mock).mockReturnValue(of([]));
      actions$ = of(AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'pipe' }));
      const effects = TestBed.inject(DrawingsAllTextSearchEffects);

      // Act & Assert
      effects.countAllDrawings$.subscribe(() => {
        expect(drawingTextSearchService.countAllDrawings).toHaveBeenCalledWith('estimate-1', 'pipe');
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
});
