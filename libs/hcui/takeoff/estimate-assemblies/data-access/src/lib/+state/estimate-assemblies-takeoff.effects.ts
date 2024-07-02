import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyAction, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as EstimateAssembliesTakeoffActions from './estimate-assemblies-takeoff.actions';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable()
export class EstimateAssembliesTakeoffEffects {
  constructor(
    private actions$: Actions, 
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService,
  ) {}

  loadingAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.contentSelected),
      map((content) => {
        return CoreTakeoffAction.contentLoading({ catalog: content.content.catalog, itemId: content.content.id });
      })
    )
  );

  loadingRecommendedEstimateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffActions.recommendedContentSelected),
      map((content) => {
        return CoreTakeoffAction.contentLoading({ catalog: content.content.catalog, itemId: content.content.id });
      })
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffContainerAction.contentSelected),
      concatMap((action) =>
        this.assemblyTakeoffService.getAssemblyContents(action.content.estimateId, (typeof action.content.id === 'object' && action.content.id && action.content.id[0]) ? action.content.id[0] : action.content.id).pipe(
          map((content) => {
            content.forEach((item) => {item.id = undefined});
            const assembly = this.assemblyMapperService.mapEstimateLineItemToAssembly(action.content, content);
            assembly.id = undefined;

            assembly.items.forEach(item => {
              item.estimateLineItemId = undefined;
            });

            assembly.assemblyType = this.getAssemblyType(assembly.items);

            return AssemblyAction.assemblyLoaded({ assembly: assembly });
          }),
          catchError((error) => {
            return of(CoreTakeoffAction.contentLoadingFailure({ error }));
          })
        )
      )
    )
  );

  loadRecommendedEstimateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffActions.recommendedContentSelected),
      concatMap((action) =>
        this.assemblyTakeoffService.getAssemblyContents(
          action.content.estimateId, (typeof action.content.id === 'object' && action.content.id && action.content.id[0]) 
          ? action.content.id[0] : action.content.id).pipe(
          map((content) => {
            content.forEach((item) => {item.id = undefined});
            const assembly = this.assemblyMapperService.mapEstimateLineItemToAssembly(action.content, content);
            assembly.annotationGroupId = action.annotationGroup?.id;
            assembly.count = !!action.annotationGroup ? action.annotationGroup?.annotations?.length: undefined;
            assembly.length = undefined;
            assembly.description = action.content.itemDescription;

            assembly.items.forEach(item => {
              item.estimateLineItemId = undefined;
            });

            assembly.assemblyType = this.getAssemblyType(assembly.items);

            return AssemblyAction.assemblyLoaded({ assembly: assembly });
          }),
          catchError((error) => {
            return of(CoreTakeoffAction.contentLoadingFailure({ error }));
          })
        )
      )
    ) 
  );

  private getAssemblyType(assemblyItems: AssemblyItem[]): AssemblyType {
    let assemblyType: AssemblyType;
    for (let item of assemblyItems) {
      const itemCalculationBase = this.getCalculationBase(item);

      if (!assemblyType) {
        if (itemCalculationBase === CalculationBaseType.Count) {
          assemblyType = AssemblyType.Count;
        } else if (itemCalculationBase === CalculationBaseType.Length) {
          assemblyType = AssemblyType.Length;
        }
      } else if (assemblyType == AssemblyType.Count && itemCalculationBase === CalculationBaseType.Length) {
        assemblyType = AssemblyType.LengthAndCount;
        break;
      } else if (assemblyType == AssemblyType.Length && itemCalculationBase === CalculationBaseType.Count) {
        assemblyType = AssemblyType.LengthAndCount;
        break;
      }
    };
    if (!assemblyType) {
      // Default to length if no items are found or all items all absolute (this should not happen in practice, but handle it just in case).
      // This is the fallback in other places as well.
      assemblyType = AssemblyType.Length;
    }
    return assemblyType;
  }

  // Used to obtain the assembly item calculation base in a backwards compatible way (older items do not have the calculationBase property set) 
  private getCalculationBase(assemblyItem: AssemblyItem): CalculationBaseType {
    //Fallback to Count // TODOSS we have this method also in assembly-takeoff.reducer.ts, check how to consolidate it
    let calculationBase = CalculationBaseType.Count;
  
    if (assemblyItem.calculationBase) {
      calculationBase = assemblyItem.calculationBase;
    } else {
      if (assemblyItem.measureType === ItemMeasureType.Length) {
        calculationBase = CalculationBaseType.Length;
      }
    }
  
    return calculationBase;
  };
}
