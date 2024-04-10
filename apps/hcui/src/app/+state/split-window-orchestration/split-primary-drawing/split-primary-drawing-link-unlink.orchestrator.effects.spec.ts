import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';

import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { hot } from 'jasmine-marbles';
import { SplitPrimaryDrawingLinkUnlinkOrchestratorEffects } from './split-primary-drawing-link-unlink.orchestrator.effects';

describe('SplitPrimaryDrawingLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingLinkUnlinkOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingLinkUnlinkOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitPrimaryDrawingLinkUnlinkOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastLinkAnnotationSuccess$', () => {
    it('should return linkLineItemAnnotationCompleted', () => {
      const linkItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
          linkItem.estimateLineItemId,
          linkItem.annotationGroupId,
          linkItem.itemDescription
        ),
      });

      const expected = hot('a', {
        a: SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted(),
      });

      expect(effects.broadcastLinkAnnotationSuccess$).toBeObservable(expected);
    });
  });

});
