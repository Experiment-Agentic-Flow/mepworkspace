import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyAction, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable()
export class EstimateAssembliesTakeoffEffects {
  private estimatesApi = inject(EstimatesApi);
  constructor(
    private actions$: Actions,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService
  ) {}

  loadingAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff),
      map((action) => {
        return CoreTakeoffAction.contentLoading({
          catalog: action.assemblyData.catalog,
          itemId: action.assemblyData.itemId,
        });
      })
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff),
      concatMap((action) =>
        this.assemblyTakeoffService
          .getAssemblyDefinition(this.estimatesApi.selectedEstimateId(), action.assemblyData.itemId)
          .pipe(
            map((assemblyDefinition) => {
              const assembly = this.assemblyMapperService.mapDefinitionToAssembly(assemblyDefinition);
              return AssemblyAction.assemblyLoaded({ assembly: assembly });
            }),
            catchError((error) => {
              return of(CoreTakeoffAction.contentLoadingFailure({ error }));
            })
          )
      )
    )
  );
}
