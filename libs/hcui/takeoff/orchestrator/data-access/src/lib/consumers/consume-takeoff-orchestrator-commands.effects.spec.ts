import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import { ConsumeTakeoffOrchestratorCommandsEffects } from './consume-takeoff-orchestrator-commands.effects';
import { TakeoffOrchestratorCommands } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('ConsumeTakeoffOrchestratorCommandsEffects', () => {
  let actions$: Observable<any>;
  let effects: ConsumeTakeoffOrchestratorCommandsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ConsumeTakeoffOrchestratorCommandsEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(ConsumeTakeoffOrchestratorCommandsEffects);
  });

  describe('updateTakeoff$', () => {
    it('should map updateTakeoff command to updateTakeoff action', () => {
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
            id: 'annotationGroup1Id',
            estimateId: 'estimate1Id',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup,
        ],
      };
      const actionType = ActionType.addToRun;

      actions$ = hot('a', {
        a: TakeoffOrchestratorCommands.updateTakeoff({ updateTakeoffInformation, actionType }),
      });

      expect(effects.updateTakeoff$).toBeObservable(
        hot('a', {
          a: TakeoffOrchestratorActions.updateTakeoff({ updateTakeoffInformation, actionType }),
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
        a: TakeoffOrchestratorCommands.updateTakeoffByScaleChange({ estimateId, newScale, drawingId, scaleMultiplierRatio }),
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
});
