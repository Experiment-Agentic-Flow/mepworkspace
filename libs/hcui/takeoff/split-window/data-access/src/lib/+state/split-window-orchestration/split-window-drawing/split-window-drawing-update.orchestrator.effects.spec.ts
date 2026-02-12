import { TestBed } from '@angular/core/testing';
import {
  AnnotationGroup,
  AnnotationGroupSaveObjectRequest,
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

  describe('broadcastUpdateTakeoffWithSaga$', () => {
    it('should dispatch updateTakeoff with correct payload', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'estId1',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;

      const updateTakeoffInformation = {
        estimateId: 'estId1',
        annotationGroups: [
          {
            annotationGroup: annotationGroup,
            crudOperation: CrudOperation.save,
          } as AnnotationGroupSaveObjectRequest,
        ],
      };
      const action = SplitWindowBroadcastActions.broadcastUpdateTakeoffWithSaga({
        updateTakeoffInformation,
      });
      actions$ = hot('-a', { a: action });
      const expected = hot('-b', {
        b: GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation,
        }),
      });
      expect(effects.broadcastUpdateTakeoffWithSaga$).toBeObservable(expected);
    });
  });
});
