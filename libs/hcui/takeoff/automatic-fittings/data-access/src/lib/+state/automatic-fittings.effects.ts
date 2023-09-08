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
import { NodeSolverService } from '../services/nodesolver.service';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';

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
      withLatestFrom(this.annotationsFacade.currentAnnotation$, this.stateService.featureDevNodeSolver$),
      map(([action, currentAnnotation, featureDevNodeSolver]) => {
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

        if (featureDevNodeSolver && annotationDetailsList.length > 0) {
          return AutomaticFittingsActions.getNodeSolverSolution({
            annotationDetails: annotationDetailsList,
            estimateLineItem: action.estimateLineItem,
          });
        }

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

  getNodeSolverSolution$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getNodeSolverSolution),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      switchMap(([action, currentAnnotation]) => {
        let nodeResponse: Observable<any>[] = [];

        action.annotationDetails.forEach((detail) => {
          const response = this.nodeSolverService.getSolution(detail.jsonNode).pipe(
            map((response) => {
              return { ...response, connectorId: detail.connectorId, bendAngle: detail.bendAngle };
            })
          );
          nodeResponse.push(response);
        });

        return zip(...nodeResponse).pipe(
          map((nsResults) => {
            const lineItemsBends: EstimateLineItem[] = [];

            this.automaticFittingsFacade.setNodeSolverResults(nsResults);

            nsResults.forEach((nodeResult) => {
              const angle = this.automaticFittingsSolverService.getAngleFromNodeSolverResult(nodeResult);
              const lineItemBendSolution = this.automaticFittingsSolverService.getLineItemBendSolution(
                angle ?? nodeResult.bendAngle,
                currentAnnotation.id,
                nodeResult.connectorId,
                action.estimateLineItem
              );

              lineItemsBends.push(lineItemBendSolution);
            });

            return AutomaticFittingsActions.generateLineItemFittings({
              estimateLineItem: action.estimateLineItem,
              automaticFittings: lineItemsBends,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('takeoffAutomaticFittings.failedInsert'));
            return of(AutomaticFittingsActions.generateLineItemFittingsFailure({ error: error }));
          })
        );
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

        this.annotationsFacade.updateCurrentAnnotationGroup(currentAnnotationCopy);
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
      withLatestFrom(this.automaticFittingsFacade.lineSegments$, this.stateService.featureDevNodeSolver$),
      map(([action, lineSegments, isNodeSolverEnabled]) => {
        const firstLineConnection = lineSegments.find((item) => item.id === action.connector.connectionIds[0].lineId);
        const secondLineConnection = lineSegments.find((item) => item.id === action.connector.connectionIds[1].lineId);

        if (firstLineConnection == null || secondLineConnection == null) {
          return AutomaticFittingsActions.noSolutionForUncountedElements();
        }

        if (isNodeSolverEnabled) {
          return AutomaticFittingsActions.generateNodeSolverSolution();
        } else {
          return AutomaticFittingsActions.generateCustomSolution({
            lineSegments: { firstLine: firstLineConnection, secondLine: secondLineConnection },
            groupInformation: action.groupInformation,
            connectorId: action.connector.id,
          });
        }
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
        const lineItemFittingSolution = this.automaticFittingsSolverService.getLineItemBendSolution(
          bendAngle,
          action.groupInformation.id,
          action.connectorId,
          <EstimateLineItem>{ itemDescription: action.groupInformation.description }
        );

        return AutomaticFittingsActions.generateCustomSolutionSuccess({
          lineItemFittingSolution: lineItemFittingSolution,
        });
      })
    )
  );

  linkGeneratedSolutionWithAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.generateCustomSolutionSuccess),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, currentAnnotation]) => {
        const currentAnnotationCopy: AnnotationGroup<TakeoffAnnotation> = cloneDeep(currentAnnotation);

        currentAnnotationCopy.annotations.find((annotation) => {
          const annotationToBeLinked = annotation.id === action.lineItemFittingSolution.annotationId;
          if (annotationToBeLinked) {
            annotation.takeoffId = action.lineItemFittingSolution.id;
          }
        });
        return AnnotationActions.updateCurrentAnnotationGroup(currentAnnotationCopy);
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private automaticFittingsSolverService: AutomaticFittingsSolverService,
    private nodeSolverService: NodeSolverService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {}
}
