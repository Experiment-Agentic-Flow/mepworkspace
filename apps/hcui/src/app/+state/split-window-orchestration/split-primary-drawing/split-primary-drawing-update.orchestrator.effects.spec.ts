import { TestBed } from '@angular/core/testing';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitPrimaryDrawingUpdateOrchestratorEffects } from './split-primary-drawing-update.orchestrator.effects';

describe('SplitPrimaryDrawingUpdateOrchestratorEffects', () => {
  let actions$;
  let effects: SplitPrimaryDrawingUpdateOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingUpdateOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitPrimaryDrawingUpdateOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should call GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      const expected = hot('a', {
        a: GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
        }),
      });

      expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toBeObservable(expected);
    });
  });
});
