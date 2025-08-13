import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
import * as AutomaticFittingsBroadcastAction from './automatic-fittings-broadcast.actions';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';

@Injectable()
export class AutomaticFittingsEffects {
  setConnector$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.addConnector, AutomaticFittingsBroadcastAction.broadcastAddConnector),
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
          drawingId: action.connector.drawingId,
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
          action.connectorId,
          action.drawingId
        );

        return AutomaticFittingsActions.generateCustomSolutionSuccess({
          partialLineItemFittingSolution: partialLineItemFittingSolution,
        });
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private automaticFittingsSolverService: AutomaticFittingsSolverService
  ) {}
}
