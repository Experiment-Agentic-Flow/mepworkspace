import { TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingUpdateOrchestratorEffects } from './split-window-drawing-update.orchestrator.effects';

describe('SplitWindowDrawingUpdateOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingUpdateOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitWindowDrawingUpdateOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowDrawingUpdateOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateLineItemByChangingAnnotationGroup$', () => {
    it('should call GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup on SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup action ', () => {
      actions$ = hot('a', {
        a: SplitWindowBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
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

      expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toSatisfyOnFlush(() => {
        expect(effects.broadcastUpdateLineItemByChangingAnnotationGroup$).toBeObservable(expected);
      });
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
