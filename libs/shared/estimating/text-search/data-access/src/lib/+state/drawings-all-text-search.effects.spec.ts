import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsAllTextSearchEffects } from './drawings-all-text-search.effects';
import { AllDrawingsTextSearchActions } from './text-search.actions';

describe('DrawingsAllTextSearchEffects', () => {
  let actions$: Observable<unknown>;
  let effects: DrawingsAllTextSearchEffects;
  let drawingTextSearchService: jest.Mocked<DrawingTextSearchService>;

  const mockCounts = [{ fileKey: 'key1', count: 3 }];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingsAllTextSearchEffects,
        provideMockActions(() => actions$),
        {
          provide: DrawingTextSearchService,
          useValue: MockService(DrawingTextSearchService),
        },
      ],
    });

    effects = TestBed.inject(DrawingsAllTextSearchEffects);
    drawingTextSearchService = TestBed.inject(DrawingTextSearchService) as jest.Mocked<DrawingTextSearchService>;
  });

  describe('countAllDrawings$', () => {
    it('should dispatch countAllDrawingsSuccess on successful API call', () => {
      drawingTextSearchService.countAllDrawings = jest.fn(() => of(mockCounts));

      actions$ = hot('-a', {
        a: AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'est1', query: 'pipe' }),
      });

      const expected = cold('-b', {
        b: AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts: mockCounts }),
      });

      expect(effects.countAllDrawings$).toBeObservable(expected);
    });

    it('should dispatch countAllDrawingsFailure on API error', () => {
      const error = new Error('API error');
      drawingTextSearchService.countAllDrawings = jest.fn(() => throwError(() => error));

      actions$ = hot('-a', {
        a: AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'est1', query: 'pipe' }),
      });

      const expected = cold('-b', {
        b: AllDrawingsTextSearchActions.countAllDrawingsFailure({ error }),
      });

      expect(effects.countAllDrawings$).toBeObservable(expected);
    });
  });
});
