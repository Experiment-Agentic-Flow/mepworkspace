import { initialVersionDrawingsState, versionDrawingsReducer } from './version-drawings.reducer';
import { orchestrateCopyAnnotationsToNewDrawingStarted, orchestrateCopyAnnotationsToNewDrawingSuccess } from './version-drawings.actions';

describe('versionDrawingsReducer', () => {
  describe('orchestrateCopyAnnotationsToNewDrawingSuccess', () => {
    it(`should remove the request with the returned correlation Id from the requestsInProgress 
      and set the completedVersionDrawingRequest to that request`, () => {
      const state = {
        ...initialVersionDrawingsState,
      };

      state.requestsInProgress = [
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingSuccess({ correlationId: "corr_567" });
      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        }]);

      expect(result.completedVersionDrawingRequest).toEqual(
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          completedSuccesfully: true
        });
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
            matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        },
      ];
      
      const action = orchestrateCopyAnnotationsToNewDrawingStarted({versionDrawingRequest:{
        correlationId: 'corr_567',
        originalDrawingId: 'orig_567',
        revisedDrawingId: 'rev_567',
        matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
        estimateId: 'estimateId',
      }});

      const result = versionDrawingsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.requestsInProgress).toEqual([
        {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
            estimateId: 'estimateId',
        },
        {
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          matrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
        },
      ]);
    });
  });
});
