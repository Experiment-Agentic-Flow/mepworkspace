import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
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
    it('should call GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups action when update fault tolerance is disabled', () => {
      const actionType = ActionType.addToRun;
      effects.isUpdateFaultToleranceEnabled = signal(false);

      const annotationGroup1 = {
        estimateId: 'test-estimate-id-1',
        estimateLineItemId: 'test-line-item-id-1',
        id: 'test-annotation-id-1',
        annotations: [],
        drawingId: 'test-drawing-id-1',
      } as AnnotationGroup;

      const annotationGroup2 = {
        estimateId: 'test-estimate-id-1',
        estimateLineItemId: 'test-line-item-id-2',
        id: 'test-annotation-id-2',
        annotations: [],
        drawingId: 'test-drawing-id-1',
      } as AnnotationGroup;

      const batchToSend = [
        {
          itemIds: ['test-item-id-1'],
          annotationDetails: {
            annotationGroup: annotationGroup1,
            countedCount: 5,
            countedLength: 10,
          },
          actionType: actionType,
        },
        {
          itemIds: ['test-item-id-2'],
          annotationDetails: {
            annotationGroup: annotationGroup2,
            countedCount: 8,
            countedLength: 15,
          },
          actionType: actionType,
        },
      ];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups({
          batchToSend: batchToSend,
        }),
      });

      expect(effects.broadcastUpdateLineItemsByChangingAnnotationGroups$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups({
            updateLineItemsBatch: batchToSend,
          }),
        })
      );
    });

    it('should call GraphicalTakeoffActions.updateTakeoff on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups action when update fault tolerance is enabled', () => {
      effects.isUpdateFaultToleranceEnabled = signal(true);

      const annotationGroup1 = {
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id-1',
        id: 'test-annotation-id-1',
        annotations: [],
        drawingId: 'test-drawing-id',
      } as AnnotationGroup;

      const annotationGroup2 = {
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id-2',
        id: 'test-annotation-id-2',
        annotations: [],
        drawingId: 'test-drawing-id',
      } as AnnotationGroup;

      const batchToSend = [
        {
          itemIds: ['test-item-id-1'],
          annotationDetails: {
            annotationGroup: annotationGroup1,
            countedCount: 10,
            countedLength: 20,
          },
          actionType: ActionType.addToRun,
        },
        {
          itemIds: ['test-item-id-2'],
          annotationDetails: {
            annotationGroup: annotationGroup2,
            countedCount: 15,
            countedLength: 30,
          },
          actionType: ActionType.addToRun,
        },
      ];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups({
          batchToSend: batchToSend,
        }),
      });

      expect(effects.broadcastUpdateLineItemsByChangingAnnotationGroups$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.updateTakeoff({
            updateTakeoffInformation: {
              estimateId: 'test-estimate-id',
              estimateLineItemQuantityUpdates: [
                {
                  estimateLineItemId: 'test-line-item-id-1',
                  length: 20,
                  count: 10,
                },
                {
                  estimateLineItemId: 'test-line-item-id-2',
                  length: 30,
                  count: 15,
                },
              ],
              annotationGroups: [annotationGroup1, annotationGroup2],
            },
            actionType: ActionType.addToRun,
          }),
        })
      );
    });
  });

  describe('broadcastSaveAnnotationGroupsSuccess$', () => {
    it('should dispatch AnnotationCommands.syncSaveAnnotationGroupsSuccess when receiving broadcastSaveAnnotationGroupsSuccess action', () => {
      const annotationGroups = [
        {
          annotationGroup: {
            id: 'annotation-group-id-1',
            estimateLineItemId: 'line-item-id-1',
            estimateId: 'estimate-id-1',
            drawingId: 'drawing-id-1',
            annotations: []
          } as AnnotationGroup,
          crudOperation: CrudOperation.save
        } as AnnotationGroupSaveObject
      ];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastSaveAnnotationGroupsSuccess({ annotationGroups }),
      });

      const expected = hot('a', {
        a: AnnotationCommands.syncSaveAnnotationGroupsSuccess(annotationGroups),
      });

      expect(effects.broadcastSaveAnnotationGroupsSuccess$).toBeObservable(expected);
    });
  });
});
