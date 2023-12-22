import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, TakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';

@Injectable()
export class DeleteLineItemOrchestratorEffect {
  constructor(
    private actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private stateService: TakeoffOrchestratorDataAccessStateServiceInterface
  ) {}

  deleteEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorAction.deleteLineItem),
      withLatestFrom(this.stateService.featureAutomaticFittings$, this.annotationsFacade.annotationGroups$),
      map(([action, automaticFittings, annotationGroups]) => {
        const estimateLineItemId = action.lineItem.estimateLineItemId;
        if (automaticFittings) {
          const annotationGroup = annotationGroups?.find((annotationGroup) => {
            return annotationGroup.estimateLineItemId === estimateLineItemId;
          }) as AnnotationGroup<TakeoffAnnotation>;

          //call deleteLineItemsByAnnotationGroup method only if the selected item is a main item (not a sub item)
          if (annotationGroup != null) {
            const annotationsList = annotationGroup?.annotations;

            //get all the takeoff ids from an annotation, including fittings and line item ids
            const takeoffIdsToDelete = [...new Set(annotationsList?.map((annotation) => annotation.takeoffId))];

            return GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({
              itemIds: takeoffIdsToDelete,
              fittingId: estimateLineItemId,
            });
          } else if (estimateLineItemId) {
            const itemDescription = action.lineItem.estimateLineItemDescription;
            return GraphicalTakeoffActions.deleteTakeoff({ estimateLineItemId, itemDescription });
          }
        } else {
          if (estimateLineItemId) {
            const itemDescription = action.lineItem.estimateLineItemDescription;
            return GraphicalTakeoffActions.deleteTakeoff({ estimateLineItemId, itemDescription });
          }
        }
      })
    )
  );
}
