import { VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';
import { VERSION_DRAWINGS_FEATURE_KEY } from './version-drawings.reducer';
import * as versionDrawingsSelectors from './version-drawings.selectors';

describe('VersionDrawingsSelectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = {
      [VERSION_DRAWINGS_FEATURE_KEY]: {
        requestsInProgress: [
          {
            correlationId: 'corr_567',
            originalDrawingId: 'orig_567',
            revisedDrawingId: 'rev_567',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            estimateId: 'estimateId',
            status: VersionDrawingRequestStatus.CompletedSuccessfully,
          },
        ],
        newRequests: [
          {
            correlationId: 'corr_123',
            originalDrawingId: 'orig_123',
            revisedDrawingId: 'rev_123',
            transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            estimateId: 'estimateId',
          },
        ],
      },
    };
  });

  it('getCompletedVersionDrawingRequest should return the completedVersionDrawingRequest', () => {
    const result = versionDrawingsSelectors.getRequestsInProgress(storeState);

    expect(result).toEqual([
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

  it('getNewRequests should return the newRequests part of state', () => {
    const result = versionDrawingsSelectors.getNewRequests(storeState);

    expect(result).toEqual([
      {
        correlationId: 'corr_123',
        originalDrawingId: 'orig_123',
        revisedDrawingId: 'rev_123',
        transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        estimateId: 'estimateId',
      },
    ]);
  });
});
