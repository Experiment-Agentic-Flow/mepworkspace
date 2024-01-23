import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, TakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';
import { DeleteLineItemOrchestratorEffect } from './delete-lineitem-orchestrator.effects';

describe('DeleteLineItemOrchestratorEffect', () => {
  let actions$: Subject<Action>;
  let stateService: TakeoffOrchestratorDataAccessStateServiceInterface;

  beforeEach(() => {
    actions$ = new Subject();
    stateService = MockService(TakeoffOrchestratorDataAccessStateServiceInterface);
    stateService.featureAutomaticFittings$ = of(true);
    stateService.annotationGroups$ = of([]);

    TestBed.configureTestingModule({
      providers: [
        DeleteLineItemOrchestratorEffect,
        { provide: TakeoffOrchestratorDataAccessStateServiceInterface, useValue: stateService },
        provideMockActions(() => actions$.asObservable()),
      ],
    });
  });

  it('should dispatch deleteTakeoff action from GraphicalTakeoffActions when featureAutomaticFittings$ is false', () => {
    const action = TakeoffOrchestratorAction.deleteLineItem({
      estimateLineItemId: '123',
      estimateLineItemDescription: 'description',
    });
    stateService.featureAutomaticFittings$ = of(false);
    stateService.annotationGroups$ = of([]);
    const effect = TestBed.inject(DeleteLineItemOrchestratorEffect);

    const emits = [];
    effect.deleteEstimateLineItem$.subscribe((result) => {
      emits.push(result);
    });
    actions$.next(action);

    expect(emits[0]).toEqual(
      GraphicalTakeoffActions.deleteTakeoff({
        estimateLineItemId: action.estimateLineItemId,
        itemDescription: action.estimateLineItemDescription,
      })
    );
  });

  it('should dispatch deleteLineItemsByAnnotationGroup action from GraphicalTakeoffActions when featureAutomaticFittings$ is true and item has annotations', () => {
    const action = TakeoffOrchestratorAction.deleteLineItem({
      estimateLineItemId: '123',
      estimateLineItemDescription: 'description',
    });
    const automaticFittings = true;
    const expectedAnnotationGroups = [
      {
        id: 'test-group-id',
        estimateLineItemId: action.estimateLineItemId,
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
            takeoffId: '1',
          },
          {
            id: 'annotation-2',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
            takeoffId: '2',
          },
        ],
      } as AnnotationGroup<TakeoffAnnotation>,
    ];
    stateService.featureAutomaticFittings$ = of(automaticFittings);
    stateService.annotationGroups$ = of(expectedAnnotationGroups);
    const effect = TestBed.inject(DeleteLineItemOrchestratorEffect);

    const emits = [];
    effect.deleteEstimateLineItem$.subscribe((result) => {
      emits.push(result);
    });
    actions$.next(action);

    expect(emits[0]).toEqual(
      GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({
        itemIds: ['1', '2'],
        fittingId: action.estimateLineItemId,
      })
    );
  });

  it('should dispatch deleteTakeoff action from GraphicalTakeoffActions when featureAutomaticFittings$ is true and item does not have annotations', () => {
    const action = TakeoffOrchestratorAction.deleteLineItem({
      estimateLineItemId: '123',
      estimateLineItemDescription: 'description',
    });
    const automaticFittings = true;
    const expectedAnnotationGroups = [
      {
        id: 'test-group-id',
        estimateLineItemId: '1',
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
            takeoffId: '1',
          },
          {
            id: 'annotation-2',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
            takeoffId: '2',
          },
        ],
      } as AnnotationGroup,
    ];
    stateService.featureAutomaticFittings$ = of(automaticFittings);
    stateService.annotationGroups$ = of(expectedAnnotationGroups);
    const effect = TestBed.inject(DeleteLineItemOrchestratorEffect);

    const emits = [];
    effect.deleteEstimateLineItem$.subscribe((result) => {
      emits.push(result);
    });
    actions$.next(action);

    expect(emits[0]).toEqual(
      GraphicalTakeoffActions.deleteTakeoff({
        estimateLineItemId: action.estimateLineItemId,
        itemDescription: action.estimateLineItemDescription,
      })
    );
  });
});
