import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';

import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BehaviorSubject } from 'rxjs';
import { SplitPrimaryDrawingLinkUnlinkOrchestratorEffects } from './split-primary-drawing-link-unlink.orchestrator.effects';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { hot } from 'jasmine-marbles';

describe('SplitPrimaryDrawingLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingLinkUnlinkOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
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
