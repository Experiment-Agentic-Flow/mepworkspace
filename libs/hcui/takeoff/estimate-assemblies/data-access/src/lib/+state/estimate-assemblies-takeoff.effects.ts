import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyAction, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class EstimateAssembliesTakeoffEffects {
  constructor(
    private actions$: Actions, 
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService
  ) {}

  loadingAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.contentSelected),
      map((content) => {
        return CoreTakeoffAction.contentLoading({ catalog: content.content.catalog, itemId: content.content.id });
      })
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.contentSelected),
      concatMap((action) =>
        this.assemblyTakeoffService.getAssemblyContents(action.content.estimateId, action.content.id).pipe(
          map((content) => {
            const assembly = this.assemblyMapperService.mapEstimateLineItemToAssembly(action.content, content);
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
