import { Version } from '@angular/core';
import { initialVersionDrawingsState, VERSION_DRAWINGS_FEATURE_KEY, VersionDrawingsState } from './version-drawings.reducer';
import * as versionDrawingsSelectors from './version-drawings.selectors';
import { VersionDrawingRequestStatus } from '@hcworkspace/shared/estimating/drawings/model';

describe('VersionDrawingsSelectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = {
      [VERSION_DRAWINGS_FEATURE_KEY]: {
        requestsInProgress: [{
          correlationId: 'corr_567',
          originalDrawingId: 'orig_567',
          revisedDrawingId: 'rev_567',
          transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
          estimateId: 'estimateId',
          status: VersionDrawingRequestStatus.CompletedSuccessfully
        }]
      }
    }
  });

  it('getCompletedVersionDrawingRequest should return the completedVersionDrawingRequest', () => {
    const result = versionDrawingsSelectors.getRequestsInProgress(storeState);

    expect(result).toEqual([{
      correlationId: 'corr_567',
      originalDrawingId: 'orig_567',
      revisedDrawingId: 'rev_567',
      transformMatrix: {a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6},
      estimateId: 'estimateId',
      status: VersionDrawingRequestStatus.CompletedSuccessfully
    }]);
  });
});
