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

    it('should dispatch triggerTextScanning when DRAWING_TEXT_NOT_SCANNED error occurs', () => {
      const notScannedError = {
        status: 204,
        error: { errorCode: 'DRAWING_TEXT_NOT_INDEXED', message: 'Drawing text has not been scanned yet.' },
      };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notScannedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should dispatch triggerTextScanning when 204 status error occurs', () => {
      const notScannedError = { status: 204 };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notScannedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', pdfPath: undefined, query: 'test' }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should retry search after delay when post-scanning search returns empty results', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;

      drawingTextSearchService.searchDrawing = jest.fn(() => of([]));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 0, isPostScanning: true }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1, isPostScanning: true })
      );
      jest.useRealTimers();
    });

    it('should fail with timeout when TEXT_NOT_READY persists at max retries', () => {
      const textNotReadyError = {
        status: 202,
        error: { errorCode: 'TEXT_NOT_READY', message: 'Text scanning is in progress.' },
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => textNotReadyError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({
          drawingId: 'd1',
          fileKey: 'key1',
          query: 'test',
          retryCount: 12,
          isPostScanning: true,
        }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({
          error: new Error('OCR scanning timed out. Please try again later.'),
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
        error: { errorCode: 'TEXT_NOT_READY', message: 'Text scanning is in progress.' },
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => textNotReadyError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 2, isPostScanning: false }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 3, isPostScanning: false })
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
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1, isPostScanning: false })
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
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 2, isPostScanning: false })
      );
      jest.useRealTimers();
    });

    it('should trigger scanning when backend message indicates drawing is not scanned', () => {
      const notScannedByMessageError = {
        error: { message: 'Drawing is not scanned yet' },
        status: 'not-a-number',
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notScannedByMessageError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', pdfPath: undefined, query: 'test' }),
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

    it('should dispatch failure for non-numeric status errors without scanned/not-ready message', () => {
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

  describe('triggerTextScanning$', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should call service.triggerTextScanning and dispatch success after delay', () => {
      const drawingId = 'd1';
      const fileKey = 'key1';
      const pdfPath = 'path.pdf';
      const query = 'test';
      let emittedAction: unknown = null;

      drawingTextSearchService.triggerTextScanning = jest.fn(() => of(void 0));

      actions$ = of(TextSearchActions.triggerTextScanning({ drawingId, fileKey, pdfPath, query }));

      effects.triggerTextScanning$.subscribe((action) => {
        emittedAction = action;
      });

      // Advance timers to trigger the delay
      jest.advanceTimersByTime(1500);

      expect(emittedAction).toEqual(TextSearchActions.triggerTextScanningSuccess({ drawingId, fileKey, pdfPath, query }));
      expect(drawingTextSearchService.triggerTextScanning).toHaveBeenCalledWith('estimate-123', fileKey, pdfPath);
    });

    it('should dispatch failure when service.triggerTextScanning throws', () => {
      const error = new Error('Scanning failed');
      let emittedAction: unknown = null;
      drawingTextSearchService.triggerTextScanning = jest.fn(() => throwError(() => error));

      actions$ = of(TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.triggerTextScanning$.subscribe((action) => {
        emittedAction = action;
      });

      expect(emittedAction).toEqual(TextSearchActions.triggerTextScanningFailure({ error }));
    });
  });

  describe('retrySearchAfterScanning$', () => {
    it('should dispatch searchDrawing with isPostScanning flag after scanning success', () => {
      const drawingId = 'd1';
      const fileKey = 'key1';
      const pdfPath = 'path.pdf';
      const query = 'test';

      actions$ = hot('-a', {
        a: TextSearchActions.triggerTextScanningSuccess({ drawingId, fileKey, pdfPath, query }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawing({ drawingId, fileKey, pdfPath, query, isPostScanning: true }),
      });

      expect(effects.retrySearchAfterScanning$).toBeObservable(expected);
    });
  });
});
