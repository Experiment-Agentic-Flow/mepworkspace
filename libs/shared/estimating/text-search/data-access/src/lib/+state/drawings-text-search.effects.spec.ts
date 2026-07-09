import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsTextSearchEffects } from './drawings-text-search.effects';
import { TextSearchActions } from './text-search.actions';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('DrawingsTextSearchEffects', () => {
  let actions$: Observable<unknown>;
  let effects: DrawingsTextSearchEffects;
  let drawingTextSearchService: jest.Mocked<DrawingTextSearchService>;
  let estimatesApiMock: { selectedEstimateId$: BehaviorSubject<string> };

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
    estimatesApiMock = { selectedEstimateId$: new BehaviorSubject<string>('estimate-123') };

    TestBed.configureTestingModule({
      providers: [
        DrawingsTextSearchEffects,
        provideMockActions(() => actions$),
        {
          provide: DrawingTextSearchService,
          useValue: MockService(DrawingTextSearchService),
        },
        {
          provide: EstimatesApi,
          useValue: estimatesApiMock,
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

    it('should dispatch triggerTextExtraction when DRAWING_TEXT_NOT_INDEXED error occurs', () => {
      const notIndexedError = {
        status: 204,
        error: { errorCode: 'DRAWING_TEXT_NOT_INDEXED', message: 'Drawing text has not been indexed yet.' },
      };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notIndexedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextExtraction({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should dispatch triggerTextExtraction when 204 status error occurs', () => {
      const notIndexedError = { status: 204 };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notIndexedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextExtraction({ drawingId: 'd1', fileKey: 'key1', pdfPath: undefined, query: 'test' }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should retry search after delay when post-extraction search returns empty results', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;

      drawingTextSearchService.searchDrawing = jest.fn(() => of([]));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 0, isPostExtraction: true }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1, isPostExtraction: true })
      );
      jest.useRealTimers();
    });

    it('should fail with timeout when TEXT_NOT_READY persists at max retries', () => {
      const textNotReadyError = {
        status: 202,
        error: { errorCode: 'TEXT_NOT_READY', message: 'Text extraction is in progress.' },
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => textNotReadyError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({
          drawingId: 'd1',
          fileKey: 'key1',
          query: 'test',
          retryCount: 12,
          isPostExtraction: true,
        }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({
          error: new Error('OCR extraction timed out. Please try again later.'),
        }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should retry search after delay when TEXT_NOT_READY error occurs before max retries', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;
      const textNotReadyError = {
        status: 202,
        error: { errorCode: 'TEXT_NOT_READY', message: 'Text extraction is in progress.' },
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => textNotReadyError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 2, isPostExtraction: false }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 3, isPostExtraction: false })
      );
      jest.useRealTimers();
    });

    it('should treat 202 status without structured code as text-not-ready and retry', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;
      const statusOnlyError = { status: 202 };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => statusOnlyError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 0 }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1, isPostExtraction: false })
      );
      jest.useRealTimers();
    });

    it('should treat text-not-ready message as text-not-ready and retry', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;
      const messageOnlyError = {
        error: { message: 'Backend says still processing OCR' },
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => messageOnlyError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1 }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 2, isPostExtraction: false })
      );
      jest.useRealTimers();
    });

    it('should trigger extraction when backend message indicates drawing is not indexed', () => {
      const notIndexedByMessageError = {
        error: { message: 'Drawing is not indexed yet' },
        status: 'not-a-number',
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notIndexedByMessageError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextExtraction({ drawingId: 'd1', fileKey: 'key1', pdfPath: undefined, query: 'test' }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should dispatch failure for non-object errors', () => {
      const primitiveError = 'boom';
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => primitiveError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({ error: primitiveError }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should dispatch failure for non-numeric status errors without indexed/not-ready message', () => {
      const notNumericStatusError = { status: 'abc', error: { message: '' } };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notNumericStatusError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expectedNonNumeric = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({ error: notNumericStatusError }),
      });

      expect(effects.searchDrawing$).toBeObservable(expectedNonNumeric);
    });
  });

  describe('triggerTextExtraction$', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should call service.triggerTextExtraction and dispatch success after delay', () => {
      const drawingId = 'd1';
      const fileKey = 'key1';
      const pdfPath = 'path.pdf';
      const query = 'test';
      let emittedAction: unknown = null;

      drawingTextSearchService.triggerTextExtraction = jest.fn(() => of(void 0));

      actions$ = of(TextSearchActions.triggerTextExtraction({ drawingId, fileKey, pdfPath, query }));

      effects.triggerTextExtraction$.subscribe((action) => {
        emittedAction = action;
      });

      // Advance timers to trigger the delay
      jest.advanceTimersByTime(1500);

      expect(emittedAction).toEqual(TextSearchActions.triggerTextExtractionSuccess({ drawingId, fileKey, pdfPath, query }));
      expect(drawingTextSearchService.triggerTextExtraction).toHaveBeenCalledWith('estimate-123', fileKey, pdfPath);
    });

    it('should dispatch failure when service.triggerTextExtraction throws', () => {
      const error = new Error('Extraction failed');
      let emittedAction: unknown = null;
      drawingTextSearchService.triggerTextExtraction = jest.fn(() => throwError(() => error));

      actions$ = of(TextSearchActions.triggerTextExtraction({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.triggerTextExtraction$.subscribe((action) => {
        emittedAction = action;
      });

      expect(emittedAction).toEqual(TextSearchActions.triggerTextExtractionFailure({ error }));
    });
  });

  describe('retrySearchAfterExtraction$', () => {
    it('should dispatch searchDrawing with isPostExtraction flag after extraction success', () => {
      const drawingId = 'd1';
      const fileKey = 'key1';
      const pdfPath = 'path.pdf';
      const query = 'test';

      actions$ = hot('-a', {
        a: TextSearchActions.triggerTextExtractionSuccess({ drawingId, fileKey, pdfPath, query }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawing({ drawingId, fileKey, pdfPath, query, isPostExtraction: true }),
      });

      expect(effects.retrySearchAfterExtraction$).toBeObservable(expected);
    });
  });
});
