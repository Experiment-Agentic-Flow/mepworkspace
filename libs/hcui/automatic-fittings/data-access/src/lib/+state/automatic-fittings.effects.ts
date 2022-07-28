import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, switchMap, withLatestFrom, map } from 'rxjs/operators';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import cloneDeep from 'lodash/cloneDeep';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of, zip } from 'rxjs';
import { AutomaticFittingsFacade } from '../..';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { NodeSolverService } from '../services/nodesolver.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

@Injectable()
export class AutomaticFittingsEffects {
  getResponseFromNodeSolver1$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.getResponseFromNodeSolver),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      switchMap(([action, currentAnnotation]) => {
        const connectorPoints = this.automaticFittingsSolverService.getConnectorPoints(currentAnnotation);

        let response = null;
        let loadNodeResponseRequests: Observable<any>[] = [];
        connectorPoints.forEach((connectorPoint) => {
          response = this.automaticFittingsSolverService.getAnnotationDetails(connectorPoint, currentAnnotation);
          if (response != null) {
            loadNodeResponseRequests.push(this.nodeSolverService.getSolution(response.jsonNode));
          }
        });

        return zip(...loadNodeResponseRequests).pipe(
          map((result) => {
            const lineItemsBends: EstimateLineItem[] = [];
            result.forEach((node) => {
              const angle = this.automaticFittingsSolverService.getAngleFromNS(node);
              connectorPoints.forEach((connectorPoint) => {
                const lineItemBendSolution = this.automaticFittingsSolverService.getLineItemBendSolution(
                  angle ?? response.bendAngle,
                  currentAnnotation.id,
                  connectorPoint.id,
                  action.estimateLineItem
                );

                lineItemsBends.push(lineItemBendSolution);
              });
            });

            return AutomaticFittingsActions.generateAutomaticFittings({
              estimateLineItem: action.estimateLineItem,
              automaticFittings: lineItemsBends,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return of(AutomaticFittingsActions.generateAutomaticFittingsFailure({ error: error }));
          })
        );
      })
    )
  );

  updateAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.generateAutomaticFittings),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, currentAnnotation]) => {
        const currentAnnotationCopy: AnnotationGroup = cloneDeep(currentAnnotation);
        action.automaticFittings.forEach((eli) => {
          const annotationToBeMapped = currentAnnotationCopy.annotations.find(
            (annotation) => annotation.id === eli.annotationId
          );
          if (annotationToBeMapped) {
            annotationToBeMapped.takeoffId = eli.id;
          }
        });

        this.annotationsFacade.updateAnnotationGroup(currentAnnotationCopy);
        return AutomaticFittingsActions.generateAutomaticFittingsSuccess({
          estimateLineItem: action.estimateLineItem,
          automaticFittings: action.automaticFittings,
        });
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
    private translocoService: TranslocoService
  ) {}
}
