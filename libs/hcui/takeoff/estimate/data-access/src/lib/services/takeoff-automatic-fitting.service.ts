import { Injectable, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { BehaviorSubject, combineLatest, filter, map, pairwise, take } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../takeoff-flags';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';


@Injectable()
export class TakeoffAutomaticFittingService {
  private isTakeoffItemAssembly = false;
  private automaticFittingsProcessEnabled = false;
  private shouldGenerateFittings$ = new BehaviorSubject<boolean>(false);
  readonly isAutomaticFittingsFeature: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_AutomaticFittings);

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private annotationsApi: AnnotationsApi,
    private automaticFittingsFacade: AutomaticFittingsFacade,

  ) {
    combineLatest([this.automaticFittingsFacade.isFittingGenerationEnabled$, this.shouldGenerateFittings$])
      .pipe(
        filter(([isFittingGenerationEnabled, _]) => isFittingGenerationEnabled != null),
        map(([isFittingGenerationEnabled, shouldGenerateFittings]) => {
          //enable/disable AF process
          return isFittingGenerationEnabled && shouldGenerateFittings;
        }),
        takeUntilDestroyed()
      )
      .subscribe((enableAutomaticFittings) => {
        this.automaticFittingsProcessEnabled = enableAutomaticFittings;
      });

    this.annotationsApi.currentAnnotation$
      .pipe(
        pairwise(),
        filter(([_, currentAnnotation]) => this.automaticFittingsProcessEnabled && currentAnnotation != null),
        takeUntilDestroyed()
      )
      .subscribe(([previousAnnotation, currentAnnotation]) => {
        this.updateConnectorsOnAnnotationDrawn(previousAnnotation, currentAnnotation);
        this.updateConnectorsOnAnnotationUndo(previousAnnotation, currentAnnotation);
      });
  }

  public initFittingsGeneration(takeoffItemMeasureType: ItemMeasureType, isTakeoffItemAssembly: boolean) {
    this.isTakeoffItemAssembly = isTakeoffItemAssembly;

    this.updateFittingsGeneration(takeoffItemMeasureType);
  }

  public updateFittingsGeneration(takeoffItemMeasureType: ItemMeasureType) {
    if (this.isAutomaticFittingsFeature()) {
      this.shouldGenerateFittings$.next(
        takeoffItemMeasureType === ItemMeasureType.Length && !this.isTakeoffItemAssembly
      );
    }
  }

  public finalizeFittingGeneration() {
    if (this.automaticFittingsProcessEnabled) {
      this.shouldGenerateFittings$.next(false);
      this.automaticFittingsFacade.clearSolutionsFromState();
    }
  }

  public clearSolutions() {
    if (this.automaticFittingsProcessEnabled) {
      this.automaticFittingsFacade.clearSolutionsFromState();
    }
  }

  //drawing a line segment
  private updateConnectorsOnAnnotationDrawn(previousAnnotation: AnnotationGroup, currentAnnotation: AnnotationGroup) {
    if (
      currentAnnotation.annotations.length > 2 &&
      (previousAnnotation?.annotations?.length || -1) < currentAnnotation.annotations.length
    ) {
      const length = currentAnnotation.annotations.length;
      const connector = currentAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
      const line = currentAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

      if (connector.counted && line.counted) {
        this.automaticFittingsFacade.addConnector(connector, line, {id: currentAnnotation.id, description: currentAnnotation.description});
      }
    }
  }

  //undo of a line segment
  private updateConnectorsOnAnnotationUndo(previousAnnotation: AnnotationGroup, currentAnnotation: AnnotationGroup) {
    if ((previousAnnotation?.annotations?.length || -1) > (currentAnnotation?.annotations?.length || -1)) {
      const length = previousAnnotation.annotations.length;
      const connector = previousAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
      const line = previousAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

      if (connector?.counted && line?.counted) {
        this.automaticFittingsFacade.removeLastConnector();
      }
    }
  }
}
