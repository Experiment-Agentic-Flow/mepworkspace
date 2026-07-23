import { signal } from '@angular/core';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { DrawingsTextSearchEffects } from './drawings-text-search.effects';
import { TextSearchActions } from './text-search.actions';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('DrawingsTextSearchEffects', () => {
  let actions$: Observable<unknown>;
  let effects: DrawingsTextSearchEffects;
  let drawingTextSearchService: jest.Mocked<DrawingTextSearchService>;
  let estimatesApiMock: { selectedEstimateId$: BehaviorSubject<string> };
  let featureFlagsApiMock: { getFlagStatus: jest.Mock };
  let isDrawingRescanningEnabledSignal: ReturnType<typeof signal>;

  const mockMatches = [
    {
      drawingId: 'd1',
      fileKey: 'key1',
      boundingBox: [0, 0, 10, 0, 10, 10, 0, 10] as [number, number, number, number, number, number, number, number],
    },
  ];

  beforeEach(() => {
    estimatesApiMock = { selectedEstimateId$: new BehaviorSubject<string>('estimate-123') };
    isDrawingRescanningEnabledSignal = signal(true);
    featureFlagsApiMock = {
      getFlagStatus: jest.fn().mockReturnValue(isDrawingRescanningEnabledSignal),
    };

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
        {
          provide: FeatureFlagsApi,
          useValue: featureFlagsApiMock,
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

    it('should trigger scanning when service reports TEXT_SCAN_NOT_SCANNED', () => {
      const notScannedError = {
        textScanStatus: 'TEXT_SCAN_NOT_SCANNED',
        httpStatus: 404,
        message: 'not scanned',
        cause: {},
      };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notScannedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextScanning({
          drawingId: 'd1',
          fileKey: 'key1',
          pdfPath: 'path.pdf',
          query: 'test',
        }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should return empty results when rescanning is disabled and service reports TEXT_SCAN_NOT_SCANNED', () => {
      isDrawingRescanningEnabledSignal.set(false);
      const notScannedError = {
        textScanStatus: 'TEXT_SCAN_NOT_SCANNED',
        httpStatus: 404,
        message: 'not scanned',
        cause: {},
      };
      let emittedAction: unknown = null;

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => notScannedError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      expect(emittedAction).toEqual(TextSearchActions.searchDrawingSuccess({ drawingId: 'd1', matches: [] }));
    });

    it('should retry search when service reports TEXT_SCAN_IN_PROGRESS', () => {
      jest.useFakeTimers();
      const drawingId = 'd1';
      const fileKey = 'key1';
      const query = 'test';
      let emittedAction: unknown = null;
      const inProgressError = {
        textScanStatus: 'TEXT_SCAN_IN_PROGRESS',
        httpStatus: 404,
        message: 'in progress',
        cause: {},
      };

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => inProgressError));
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

    it('should fail with timeout when TEXT_SCAN_IN_PROGRESS persists at max retries', () => {
      const inProgressError = {
        textScanStatus: 'TEXT_SCAN_IN_PROGRESS',
        httpStatus: 404,
        message: 'in progress',
        cause: {},
      };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => inProgressError));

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

    it('should trigger scanning when service reports TEXT_SCAN_FAILED', () => {
      const failedError = { textScanStatus: 'TEXT_SCAN_FAILED', httpStatus: 404, message: 'failed', cause: {} };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => failedError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', pdfPath: 'path.pdf', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.triggerTextScanning({
          drawingId: 'd1',
          fileKey: 'key1',
          pdfPath: 'path.pdf',
          query: 'test',
        }),
      });

      expect(effects.searchDrawing$).toBeObservable(expected);
    });

    it('should return empty results when rescanning is disabled and service reports TEXT_SCAN_FAILED', () => {
      isDrawingRescanningEnabledSignal.set(false);
      const failedError = {
        textScanStatus: 'TEXT_SCAN_FAILED',
        httpStatus: 404,
        message: 'failed',
        cause: {},
      };
      let emittedAction: unknown = null;

      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => failedError));
      actions$ = of(TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      expect(emittedAction).toEqual(TextSearchActions.searchDrawingSuccess({ drawingId: 'd1', matches: [] }));
    });

    it('should dispatch failure when service reports an UNKNOWN textScanStatus', () => {
      const unknownError = { textScanStatus: 'UNKNOWN', httpStatus: 400, message: 'validation error', cause: {} };
      drawingTextSearchService.searchDrawing = jest.fn(() => throwError(() => unknownError));

      actions$ = hot('-a', {
        a: TextSearchActions.searchDrawing({ drawingId: 'd1', fileKey: 'key1', query: 'test' }),
      });

      const expected = cold('-b', {
        b: TextSearchActions.searchDrawingFailure({ error: unknownError }),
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
      actions$ = of(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 0, isPostScanning: true })
      );

      effects.searchDrawing$.subscribe((action) => {
        emittedAction = action;
      });

      jest.advanceTimersByTime(15000);

      expect(emittedAction).toEqual(
        TextSearchActions.searchDrawing({ drawingId, fileKey, query, retryCount: 1, isPostScanning: true })
      );
      jest.useRealTimers();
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

      expect(emittedAction).toEqual(
        TextSearchActions.triggerTextScanningSuccess({ drawingId, fileKey, pdfPath, query })
      );
      expect(drawingTextSearchService.triggerTextScanning).toHaveBeenCalledWith('estimate-123', fileKey, pdfPath);
    });

    it('should dispatch failure when service.triggerTextScanning throws', () => {
      const error = new Error('Scanning failed');
      const emittedActions: unknown[] = [];
      drawingTextSearchService.triggerTextScanning = jest.fn(() => throwError(() => error));

      actions$ = of(TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.triggerTextScanning$.subscribe((action) => {
        emittedActions.push(action);
      });

      expect(emittedActions).toEqual([
        TextSearchActions.triggerTextScanningFailure({ error }),
        TextSearchActions.searchDrawingFailure({ error }),
      ]);
    });

    it('should dispatch success and not call service when rescanning feature flag is disabled', () => {
      isDrawingRescanningEnabledSignal.set(false);
      let emittedAction: unknown = null;
      drawingTextSearchService.triggerTextScanning = jest.fn(() => of(void 0));

      actions$ = of(TextSearchActions.triggerTextScanning({ drawingId: 'd1', fileKey: 'key1', query: 'test' }));

      effects.triggerTextScanning$.subscribe((action) => {
        emittedAction = action;
      });

      expect(drawingTextSearchService.triggerTextScanning).not.toHaveBeenCalled();
      expect(emittedAction).toEqual(
        TextSearchActions.triggerTextScanningSuccess({ drawingId: 'd1', fileKey: 'key1', query: 'test' })
      );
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
