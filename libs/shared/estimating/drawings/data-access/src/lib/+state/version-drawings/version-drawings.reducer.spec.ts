import { initialVersionDrawingsState, versionDrawingsReducer } from './version-drawings.reducer';
import {
  orchestrateCopyAnnotationsToNewDrawingsStarted,
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully,
  orchestrateCopyAnnotationsToNewDrawingRequestError,
  orchestrateCopyAnnotationsCancelSuccess,
  orchestrateCopyAnnotationsToNewDrawingsCompleted,
  orchestrateCopyAnnotationsToNewDrawingsError,
  orchestrateCopyAnnotationsToNewDrawing,
} from './version-drawings.actions';
import { VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';

describe('versionDrawingsReducer', () => {
  describe('orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully', () => {
    it(`should find the request with the returned correlation Id and set status to CompletedSuccessfully `, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({ correlationId: 'corr_567' });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: VersionDrawingRequestStatus.CompletedSuccessfully,
        },
      ]);
    });

    it(`should not update state if the request with the returned correlation Id cannnot be found in the requests in progress`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({
        correlationId: 'corr_91011',
      });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingRequestError', () => {
    it(`should find the request with the returned correlation Id and set completedSuccessfully to false and newRequests to empty`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingRequestError({ correlationId: 'corr_567' });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: VersionDrawingRequestStatus.Failed,
        },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsCancelSuccess', () => {
    it(`should find the request with the returned correlation Id and set status to Cancelled`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsCancelSuccess({ correlationId: 'corr_567' });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: VersionDrawingRequestStatus.Cancelled,
        },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingStarted', () => {
    it(`should add the request to the requests in progress array`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ];

      state.newRequests = [
        {
          correlationId: 'corr_789',
          originalDrawingId: 'orig_789',
          revisedDrawingId: 'rev_789',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingsStarted({
        versionDrawingRequests: [
          {
            correlationId: 'corr_567',
            originalDrawingId: 'orig_567',
            revisedDrawingId: 'rev_567',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            estimateId: 'estimateId',
          },
        ],
      });

      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ]);
      expect(result.newRequests).toEqual([]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCompleted', () => {
    it(`should clear all the requests in progress`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
          status: null,
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingsCompleted();
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawing', () => {
    it(`should add the payload to the newRequests part of state`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ];

      state.newRequests = [];

      const action = orchestrateCopyAnnotationsToNewDrawing({
        versionDrawingRequests: [
          {
            correlationId: 'corr_789',
            originalDrawingId: 'orig_789',
            revisedDrawingId: 'rev_789',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            estimateId: 'estimateId',
          },
        ],
      });

      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ]);
      expect(result.newRequests).toEqual([
        {
          correlationId: 'corr_789',
          originalDrawingId: 'orig_789',
          revisedDrawingId: 'rev_789',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsError', () => {
    it(`should empty out the newRequests part of state`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.newRequests = [
        {
          correlationId: 'corr_123',
          originalDrawingId: 'orig_123',
          revisedDrawingId: 'rev_123',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
          estimateId: 'estimateId',
        },
      ];

      const action = orchestrateCopyAnnotationsToNewDrawingsError();

      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.newRequests).toEqual([]);
    });
  });
});
