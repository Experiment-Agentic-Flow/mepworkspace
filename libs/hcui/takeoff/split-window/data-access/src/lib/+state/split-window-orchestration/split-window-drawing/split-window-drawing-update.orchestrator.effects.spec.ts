import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingUpdateOrchestratorEffects } from './split-window-drawing-update.orchestrator.effects';

describe('SplitWindowDrawingUpdateOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingUpdateOrchestratorEffects;
  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingUpdateOrchestratorEffects,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowDrawingUpdateOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateLineItemsByChangingAnnotationGroups$', () => {
    it('should dispatch updateLineItemsByChangingAnnotationGroups with correct batch', () => {
      const batchToSend = [
        {
          itemIds: ['1'],
          annotationDetails: {
            annotationGroup: { id: 'group1' } as AnnotationGroup,
            countedCount: 10,
            countedLength: 0,
          },
        },
      ];
      const actionType = ActionType.addToRun;
      const action = SplitWindowBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups({
        batchToSend,
        actionType: actionType,
      });
      actions$ = hot('-a', { a: action });
      const expected = hot('-b', {
        b: GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups({
          updateLineItemsBatch: batchToSend,
        }),
      });
      expect(effects.broadcastUpdateLineItemsByChangingAnnotationGroups$).toBeObservable(expected);
    });
  });

  describe('broadcastUpdateTakeoffWithSaga$', () => {
    it('should dispatch updateTakeoff with correct payload', () => {
      const updateTakeoffInformation = {
        estimateId: 'estId1',
        annotationGroups: [] as AnnotationGroup[],
        userId: 'userId1',
        additionalData: {},
      };
      const actionType = ActionType.addToRun;
      const action = SplitWindowBroadcastActions.broadcastUpdateTakeoffWithSaga({
        updateTakeoffInformation,
        actionType,
      });
      actions$ = hot('-a', { a: action });
      const expected = hot('-b', {
        b: GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation,
          actionType,
        }),
      });
      expect(effects.broadcastUpdateTakeoffWithSaga$).toBeObservable(expected);
    });
  });
});
