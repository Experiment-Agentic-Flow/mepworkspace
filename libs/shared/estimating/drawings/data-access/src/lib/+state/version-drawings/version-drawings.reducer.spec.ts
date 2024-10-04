import { initialVersionDrawingsState, versionDrawingsReducer } from './version-drawings.reducer';
import { 
  orchestrateCopyAnnotationsToNewDrawingsStarted, 
  orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully, 
  orchestrateCopyAnnotationsToNewDrawingRequestError, 
  orchestrateCopyAnnotationsToNewDrawingsCompleted
} from './version-drawings.actions';

describe('versionDrawingsReducer', () => {
  describe('orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully', () => {
    it(`should find the request with the returned correlation Id and set completedSuccessfully to true `, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: null
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({ correlationId: "corr_567" });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: true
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
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: null
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingRequestCompletedSuccessfully({ correlationId: "corr_91011" });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: null
        },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingRequestError', () => {
    it(`should find the request with the returned correlation Id and set completedSuccessfully to false `, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: null
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingRequestError({ correlationId: "corr_567" });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: false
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
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingsStarted({versionDrawingRequests:[{
        correlationId: 'corr_567',
        originalDrawingId: 'orig_567',
        revisedDrawingId: 'rev_567',
        transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
        estimateId: 'estimateId',
      }]});

      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
        },
      ]);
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
            transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
            completedSuccessfully: null
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccessfully: null
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingsCompleted();
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([]);
    });
  });
});
