import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  LegacyAnnotationGroup,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { Observable, of, zip } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
import { NodeSolverService } from '../services/nodesolver.service';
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
          currentAnnotation as LegacyAnnotationGroup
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
        let annotationDetails: any;
        let annotationDetailsList: any[] = [];

        action.connectorPoints.forEach((connectorPoint) => {
          annotationDetails = this.automaticFittingsSolverService.getAnnotationDetails(
            connectorPoint,
            currentAnnotation as LegacyAnnotationGroup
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
          const response = { connectorId: detail.connectorId, bendAngle: detail.bendAngle };

          const lineItemBendSolution = this.automaticFittingsSolverService.getLineItemBendSolution(
            response.bendAngle,
            currentAnnotation.id,
            response.connectorId,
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

  getCurrtrrentAnnotationSolution$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.addConnector),
      withLatestFrom(this.automaticFittingsFacade.nextBendConnector$, this.automaticFittingsFacade.lines$),
      map(([action, nextBend, lines]) => {
        if (!nextBend) {
          return AutomaticFittingsActions.setNextBendConnector({ nextBendConnector: action.connector });
        }
        const endConnection = lines.filter((item) => item.id === nextBend.connectionIds[0].lineId);
        const startConnection = lines.filter((item) => item.id === nextBend.connectionIds[1].lineId);
        if (endConnection == null || startConnection == null) {
          console.log('connections not available');
        }

        const bendAngle = this.automaticFittingsSolverService.getBendAngle(endConnection, startConnection);
        const partialBendEstimateLineItem: Partial<EstimateLineItem> =
          this.automaticFittingsSolverService.getPartialLineItemBendSolution(
            bendAngle,
            action.groupInformation.id,
            nextBend.id,
            action.groupInformation.description,
          );
        console.log(partialBendEstimateLineItem);
        return AutomaticFittingsActions.setNextBendConnector({ nextBendConnector: action.connector });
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
