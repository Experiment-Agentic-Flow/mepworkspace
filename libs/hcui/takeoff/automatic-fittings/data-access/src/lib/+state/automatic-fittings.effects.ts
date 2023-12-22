import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  LengthTakeoffAnnotation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { Observable, of, zip } from 'rxjs';
import { catchError, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import {
  AutomaticFittingsAnnotationDetails,
  AutomaticFittingsSolverService,
} from '../services/automatic-fittings-solver.service';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';

@Injectable()
export class AutomaticFittingsEffects {
  getConnectorPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getConnectorPoints),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, currentAnnotation]) => {
        const connectorPoints = this.automaticFittingsSolverService.getConnectorPoints(
          currentAnnotation as AnnotationGroup<LengthTakeoffAnnotation>
        );

        if (connectorPoints.length > 0) {
          return AutomaticFittingsActions.getAnnotationDetails({
            connectorPoints: connectorPoints,
            estimateLineItem: action.estimateLineItem,
          });
        }
        return AutomaticFittingsActions.generateLineItemFittings({
          estimateLineItem: action.estimateLineItem,
          automaticFittings: [],
        });
      })
    )
  );

  getAnnotationDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getAnnotationDetails),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, currentAnnotation]) => {
        let annotationDetails: AutomaticFittingsAnnotationDetails;
        let annotationDetailsList: AutomaticFittingsAnnotationDetails[] = [];

        action.connectorPoints.forEach((connectorPoint) => {
          annotationDetails = this.automaticFittingsSolverService.getAnnotationDetails(
            connectorPoint,
            currentAnnotation as AnnotationGroup<LengthTakeoffAnnotation>
          );

          // get a bend only for angles greater than 0 (45 or 90)
          if (annotationDetails.bendAngle > 0) {
            annotationDetailsList.push(annotationDetails);
          }
        });

        return AutomaticFittingsActions.getCurrentAnnotationSolution({
          annotationDetails: annotationDetailsList,
          estimateLineItem: action.estimateLineItem,
        });
      })
    )
  );

  getCurrentAnnotationSolution$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getCurrentAnnotationSolution),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, currentAnnotation]) => {
        const lineItemsBends: EstimateLineItem[] = [];
        action.annotationDetails.forEach((detail) => {
          const lineItemBendSolution = this.automaticFittingsSolverService.getLineItemBendSolution(
            detail.bendAngle,
            currentAnnotation.id,
            detail.connectorId,
            action.estimateLineItem
          );

          lineItemsBends.push(lineItemBendSolution);
        });

        return AutomaticFittingsActions.generateLineItemFittings({
          estimateLineItem: action.estimateLineItem,
          automaticFittings: lineItemsBends,
        });
      })
    )
  );

  updateAnnotationGroupAndCreateFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.generateLineItemFittings),
      withLatestFrom(this.annotationsFacade.currentAnnotation$, this.stateService.userId$, this.stateService.userName$),
      map(([action, currentAnnotation, userId, userName]) => {
        const currentAnnotationCopy: AnnotationGroup<TakeoffAnnotation> = cloneDeep(currentAnnotation);
        currentAnnotationCopy.description = action.estimateLineItem.itemDescription;
        if (!currentAnnotationCopy.user) {
          currentAnnotationCopy.user = {
            id: userId,
            name: userName,
          };
        }
        action.automaticFittings.forEach((eli) => {
          const annotationToBeMapped = currentAnnotationCopy.annotations.find(
            (annotation) => annotation.id === eli.annotationId
          );
          if (annotationToBeMapped) {
            annotationToBeMapped.takeoffId = eli.id;
          }
        });

        this.annotationsFacade.setCurrentAnnotationGroup(currentAnnotationCopy);
        return AutomaticFittingsActions.generateLineItemFittingsSuccess({
          estimateLineItem: action.estimateLineItem,
          automaticFittings: action.automaticFittings,
        });
      })
    )
  );

  setConnector$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.addConnector),
      withLatestFrom(this.automaticFittingsFacade.connectorToSolve$),
      mergeMap(([action, connectorToSolve]) => {
        if (!connectorToSolve) {
          return [AutomaticFittingsActions.setNextConnector({ nextConnector: action.connector })];
        }

        return [
          AutomaticFittingsActions.getFittingSolution({
            connector: connectorToSolve,
            groupInformation: action.groupInformation,
          }),
          AutomaticFittingsActions.setNextConnector({ nextConnector: action.connector }),
        ];
      })
    )
  );

  getFittingSolution$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getFittingSolution),
      withLatestFrom(this.automaticFittingsFacade.lineSegments$),
      map(([action, lineSegments]) => {
        const firstLineConnection = lineSegments.find((item) => item.id === action.connector.connectionIds[0].lineId);
        const secondLineConnection = lineSegments.find((item) => item.id === action.connector.connectionIds[1].lineId);

        if (firstLineConnection == null || secondLineConnection == null) {
          return AutomaticFittingsActions.noSolutionForUncountedElements();
        }

        return AutomaticFittingsActions.generateCustomSolution({
           lineSegments: { firstLine: firstLineConnection, secondLine: secondLineConnection },
           groupInformation: action.groupInformation,
           connectorId: action.connector.id,
         });
      })
    )
  );

  generateCustomSolution$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.generateCustomSolution),
      map((action) => {
        const bendAngle = this.automaticFittingsSolverService.getBendAngle(
          action.lineSegments.firstLine,
          action.lineSegments.secondLine
        );

        if (bendAngle === 0) {
          return AutomaticFittingsActions.skipZeroDegreesBendSolution();
        }

        const partialLineItemFittingSolution = this.automaticFittingsSolverService.getLineItemPartialSolution(
            bendAngle,
            action.groupInformation.id,
            action.connectorId
          );

        return AutomaticFittingsActions.generateCustomSolutionSuccess({
          partialLineItemFittingSolution: partialLineItemFittingSolution,
        });
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private automaticFittingsSolverService: AutomaticFittingsSolverService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}
}
