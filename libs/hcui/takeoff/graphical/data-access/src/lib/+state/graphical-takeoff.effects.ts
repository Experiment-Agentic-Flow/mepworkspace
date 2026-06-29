import { inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorCommands } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';

@Injectable()
export class GraphicalTakeoffEffects {
  private readonly actions$ = inject(Actions);

  updateTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateTakeoff),
      map((action) => {
        return TakeoffOrchestratorCommands.updateTakeoff({
          updateTakeoffInformation: action.updateTakeoffInformation,
        });
      })
    )
  );

  designationDrawAndCommit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.designationDrawAndCommit),
      switchMap(({ resultsToDraw, itemId, name }) => {
        const searchReady$ = this.sharedGraphicalTakeoffApi.searchResultsReadyForDesignation$.pipe(take(1));

        this.sharedGraphicalTakeoffApi.drawSearchResults(resultsToDraw);

        return searchReady$.pipe(
          switchMap(({ annotationGroups }) => {
            this.store.dispatch(
              TakeoffOrchestratorCommands.setTakeoffAnnotationGroups({ annotationGroups })
            );
            this.store.dispatch(
              AssemblyAction.assemblySelected({
                catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
                itemId,
                assemblyName: name,
                assemblyCategory: AssemblyCategory.Designation,
              })
            );
            return this.actions$.pipe(
              ofType(AssemblyAction.assemblyLoaded),
              take(1),
              map(() => {
                this.store.dispatch(
                  CoreTakeoffAction.updateTakeoffCount({ quantity: resultsToDraw.matches.length })
                );
                return AssemblyAction.takeoffCommitted();
              })
            );
          })
        );
      })
    )
  );
}
