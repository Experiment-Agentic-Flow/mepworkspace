import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { Observable, of, throwError } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsTextSearchEffects } from './drawings-text-search.effects';
import { TextSearchActions } from './text-search.actions';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';

describe('DrawingsTextSearchEffects', () => {
  let actions$: Observable<unknown>;
  let effects: DrawingsTextSearchEffects;
  let drawingTextSearchService: jest.Mocked<DrawingTextSearchService>;

  const mockMatches = [
    {
      drawingId: 'd1',
      fileKey: 'key1',
      boundingBox: [0, 0, 10, 0, 10, 10, 0, 10] as [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ],
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingsTextSearchEffects,
        provideMockActions(() => actions$),
        {
          provide: DrawingTextSearchService,
          useValue: MockService(DrawingTextSearchService),
        },
      ],
    });

    effects = TestBed.inject(DrawingsTextSearchEffects);
    drawingTextSearchService = TestBed.inject(DrawingTextSearchService) as jest.Mocked<DrawingTextSearchService>;
  });

  describe('searchDrawing$', () => {
    it('should dispatch searchDrawingSuccess on successful API call', () => {
      const fileKey = 'key1';
      const query = 'pipe';
      const drawingId = 'd1';

      drawingTextSearchService.searchDrawing = jest.fn(() =>
        of([{ fileKey, boundingBox: mockMatches[0].boundingBox }])
      );

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId, fileKey, query }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingSuccess({ drawingId, matches: mockMatches }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should dispatch searchDrawingFailure on API error', () => {
      const error = new Error('API error');
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => error));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({ error }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });
  });
});
