import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as EstimateAssembliesTakeoffAction from './estimate-assemblies-takeoff.actions';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyAction } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable()
export class EstimateAssembliesTakeoffEffects {
  constructor(
    private actions$: Actions, 
    private store: Store,
    private assemblyMapperService: AssemblyMapperService
  ) {}

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffAction.contentSelected),
      map((action) => {
        const assembly: Assembly = {} as Assembly; // TODO: get the assembly from the estimate
        const items: AssemblyItem[] = []; // TODO: get the assembly children
        //this.assemblyMapperService.mapEstimateLineItemToAssembly({}, []);
        return AssemblyAction.assemblyLoaded({ assembly: assembly });
      },
      catchError((error) => {
        return of(CoreTakeoffAction.contentLoadingFailure({ error }));
      })
      )
    )
  );
}
