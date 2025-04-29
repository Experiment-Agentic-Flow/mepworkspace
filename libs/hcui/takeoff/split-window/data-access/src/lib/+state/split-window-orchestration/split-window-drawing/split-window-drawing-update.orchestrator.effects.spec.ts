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

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should call GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action when update fault tolerance is disabled', () => {
      const actionType = ActionType.addToRun;
      effects.isUpdateFaultToleranceEnabled = signal(false);

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: [],
          annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
          actionType: actionType,
        }),
      });

      expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
            itemIds: [],
            annotationDetails: { annotationGroup: null, countedCount: 0, countedLength: 0 },
          },
        ),
        })
      );
    });

    it('should call GraphicalTakeoffActions.updateTakeoff on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action when update fault tolerance is enabled', () => {
      effects.isUpdateFaultToleranceEnabled = signal(true);

      const annotationGroup = {
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        id: 'test-annotation-id',
        annotations: [],
        drawingId: 'test-drawing-id',
      } as AnnotationGroup;

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
          itemIds: ['test-item-id'],
          annotationDetails: {
            annotationGroup: annotationGroup,
            countedCount: 10,
            countedLength: 20,
          },
          actionType: ActionType.addToRun,
        }),
      });

      expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toBeObservable(
        hot('a', {
          a: GraphicalTakeoffActions.updateTakeoff({
            updateTakeoffInformation: {
              estimateId: 'test-estimate-id',
              estimateLineItemQuantityUpdates: [
                {
                  estimateLineItemId: 'test-line-item-id',
                  length: 20,
                  count: 10,
                },
              ],
              annotationGroups: [annotationGroup],
            },
            actionType: ActionType.addToRun,
          }),
        })
      );
    });
  });

  describe('broadcastSaveAnnotationGroups$', () => {
    it('should call AnnotationCommands.saveAnnotationGroups on SplitPrimaryDrawingBroadcastActions.broadcastSaveAnnotationGroups action ', () => {
      const unlinkedGroupToDelete = {
        id: 'unlinked-group-to-delete-id-1',
        estimateLineItemId: undefined,
      } as AnnotationGroup;

      const unlinkedGroupToSave = {
        id: 'unlinked-group-to-save-id-1',
        estimateLineItemId: undefined,
      } as AnnotationGroup;

      const payload = [
        {
          annotationGroup: unlinkedGroupToSave,
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: unlinkedGroupToDelete,
          crudOperation: CrudOperation.delete,
        },
      ] as AnnotationGroupSaveObject[];

      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastSaveAnnotationGroups(payload),
      });

      const expected = hot('a', {
        a: AnnotationCommands.saveAnnotationGroups(payload),
      });

      expect(effects.broadcastSaveAnnotationGroups$).toSatisfyOnFlush(() => {
        expect(effects.broadcastSaveAnnotationGroups$).toBeObservable(expected);
      });
    });
  });
});
