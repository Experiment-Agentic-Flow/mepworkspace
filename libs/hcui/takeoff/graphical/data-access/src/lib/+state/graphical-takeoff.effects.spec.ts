import { TestBed } from '@angular/core/testing';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffOrchestratorCommands } from '@hcworkspace/takeoff/orchestrator/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';

describe('GraphicalTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [GraphicalTakeoffEffects, provideMockActions(() => actions$)],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(GraphicalTakeoffEffects);
    expect(effects).toBeTruthy();
  });

  describe('updateTakeoff', () => {
    it('should map updateTakeoff action to TakeoffOrchestratorCommands.updateTakeoff command', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;

      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'test-estimate-id',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'test-line-item-id',
            length: 100,
            count: 100,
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
        a: GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation,
        }),
      });

      const effects = TestBed.inject(GraphicalTakeoffEffects);
      expect(effects.updateTakeoff$).toBeObservable(
        hot('(a)', {
          a: TakeoffOrchestratorCommands.updateTakeoff({
            updateTakeoffInformation,
          }),
        })
      );
    });
  });
});
