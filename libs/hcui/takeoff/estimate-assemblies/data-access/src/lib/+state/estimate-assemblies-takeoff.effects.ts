import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyAction, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as EstimateAssembliesTakeoffActions from './estimate-assemblies-takeoff.actions';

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

  loadingRecommendedEstimateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateAssembliesTakeoffActions.recommendedContentSelected),
      map((content) => {
        return CoreTakeoffAction.contentLoadingForLinking({ catalog: content.content.catalog, itemId: content.content.id });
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

            let measureType: AssemblyType;
            assembly.items.forEach((item) => {
              item.estimateLineItemId = undefined;

              if (! measureType) {
                if (item.measureType == ItemMeasureType.Count) {
                  measureType = AssemblyType.Count;
                } else {
                  measureType = AssemblyType.Length;
                }
              } else if (measureType == AssemblyType.Count && item.measureType == ItemMeasureType.Length) {
                measureType = AssemblyType.LengthAndCount;
              } else if (measureType == AssemblyType.Length && item.measureType == ItemMeasureType.Count) {
                measureType = AssemblyType.LengthAndCount;
              }

            });
            assembly.assemblyType = measureType;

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

            let measureType: AssemblyType;
            assembly.items.forEach((item) => {
              item.estimateLineItemId = undefined;

              if (! measureType) {
                if (item.measureType == ItemMeasureType.Count) {
                  measureType = AssemblyType.Count;
                } else {
                  measureType = AssemblyType.Length;
                }
              } else if (measureType == AssemblyType.Count && item.measureType == ItemMeasureType.Length) {
                measureType = AssemblyType.LengthAndCount;
              } else if (measureType == AssemblyType.Length && item.measureType == ItemMeasureType.Count) {
                measureType = AssemblyType.LengthAndCount;
              }

            });
            assembly.assemblyType = measureType;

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
