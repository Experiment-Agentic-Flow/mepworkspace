import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorCommands } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { EditTypicalRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TypicalDefinition } from '@hcworkspace/hcui/takeoff/typicals/model';
import { AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';
import { ConsumeTakeoffOrchestratorCommandsEffects } from './consume-takeoff-orchestrator-commands.effects';

describe('ConsumeTakeoffOrchestratorCommandsEffects', () => {
  let actions$: Observable<any>;
  let effects: ConsumeTakeoffOrchestratorCommandsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ConsumeTakeoffOrchestratorCommandsEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(ConsumeTakeoffOrchestratorCommandsEffects);
  });

  describe('updateTakeoff$', () => {
    it('should map updateTakeoff command to updateTakeoff action', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'annotationGroup1Id',
        estimateId: 'estimate1Id',
        estimateLineItemId: 'estimateLineItemId',
        annotations: [],
        drawingId: 'drawingId',
        order: 1,
      } as AnnotationGroup;

      const updateTakeoffInformation = {
        estimateId: 'estimateId',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'lineItemId',
            length: 10,
            count: 2,
          },
        ],
        annotationGroups: [
          {
            annotationGroup: annotationGroup,
            crudOperation: CrudOperation.save,
          },
        ],
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorCommands.updateTakeoff({ updateTakeoffInformation }),
      });

      expect(effects.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation }),
        })
      );
    });
  });

  describe('updateTakeoffByScaleChange$', () => {
    it('should should dispatch TakeoffOrchestratorActions.updateTakeoffByScaleChange', () => {
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      const newScale = <Scale>{
        id: 'scaleId',
      };
      const estimateId = 'estimateId';

      actions$ = hot('a', {
        a: TakeoffOrchestratorCommands.updateTakeoffByScaleChange({
          estimateId,
          newScale,
          drawingId,
          scaleMultiplierRatio,
        }),
      });

      expect(effects.updateTakeoffByScaleChange$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateTakeoffByScaleChange({
            updateByScaleChange: { estimateId, newScale, drawingId, scaleMultiplierRatio },
          }),
        })
      );
    });
  });

  describe('editTypical$', () => {
    it('should should dispatch TakeoffOrchestratorActions.editTypical', () => {
      const typicalData: TypicalDefinition = <any>{
        typicalHeaderId: 'typical123',
        typicalHeaderName: 'Test Typical',
      };
      const annotationGroupIdsToDelete = ['item1', 'item2', 'item3'];

      const editTypicalRequest: EditTypicalRequest = {
        editTypicalData: typicalData,
        annotationGroupIdsToDelete: annotationGroupIdsToDelete,
      };

      actions$ = hot('a', {
        a: TakeoffOrchestratorCommands.editTypical({ editTypicalRequest }),
      });

      expect(effects.editTypical$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.editTypical({ editTypicalRequest }),
        })
      );
    });
  });
});
