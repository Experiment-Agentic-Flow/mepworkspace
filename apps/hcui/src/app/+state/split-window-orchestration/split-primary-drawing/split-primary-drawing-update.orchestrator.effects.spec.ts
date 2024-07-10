import { TestBed } from '@angular/core/testing';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitPrimaryDrawingUpdateOrchestratorEffects } from './split-primary-drawing-update.orchestrator.effects';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupSaveObject,
  AnnotationGroup
} from '@hcworkspace/shared/estimating/annotations/model';
import { CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';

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


  describe('broadcastSaveAnnotationGroups$', () => {
    it('should call AnnotationActions.saveAnnotationGroups on SplitPrimaryDrawingBroadcastActions.broadcastSaveAnnotationGroups action ', () => {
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
        a: SplitPrimaryDrawingBroadcastActions.broadcastSaveAnnotationGroups(payload),
      });

      const expected = hot('a', {
        a: AnnotationActions.saveAnnotationGroups(payload),
      });

      expect(effects.broadcastSaveAnnotationGroups$).toBeObservable(expected);
    });
  });
});
