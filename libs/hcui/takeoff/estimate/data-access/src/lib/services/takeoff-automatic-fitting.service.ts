import { Injectable, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';
import { BehaviorSubject, combineLatest, filter, map, pairwise } from 'rxjs';
import { FeatureFlags } from '../../../../takeoff-flags';

@Injectable()
export class TakeoffAutomaticFittingService {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private annotationsApi = inject(AnnotationsApi);
  private automaticFittingsApi = inject(AutomaticFittingsApi);
  private isTakeoffItemAssembly = false;
  private automaticFittingsProcessEnabled = false;
  private shouldGenerateFittings$ = new BehaviorSubject<boolean>(false);
  readonly isAutomaticFittingsFeature: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_AutomaticFittings
  );

  constructor() {
    combineLatest([this.automaticFittingsApi.isFittingGenerationEnabled$, this.shouldGenerateFittings$])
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
        if (this.isDrawingChanged(previousAnnotation, currentAnnotation)) {
          return;
        }
        // Only process connectors if we're on the same drawing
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
      this.automaticFittingsApi.clearSolutionsFromState();
    }
  }

  public clearSolutions() {
    if (this.automaticFittingsProcessEnabled) {
      this.automaticFittingsApi.clearSolutionsFromState();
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
        this.automaticFittingsApi.addConnector(connector, line, {
          id: currentAnnotation.id,
          description: currentAnnotation.description,
        });
      }
    }
  }

  /**
   * Process undo operations on annotations by removing connectors if needed
   */
  private updateConnectorsOnAnnotationUndo(previousGroup: AnnotationGroup, currentGroup: AnnotationGroup) {
    if (!this.wasAnnotationRemoved(previousGroup, currentGroup)) {
      return;
    }

    const length = previousGroup.annotations.length;
    const connector = previousGroup.annotations[length - 1] as LengthTakeoffCircleAnnotation;
    const line = previousGroup.annotations[length - 2] as LengthTakeoffLineAnnotation;

    if (!connector?.counted || !line?.counted) {
      return;
    }

    this.processConnectorRemoval(previousGroup, length, line);
  }

  /**
   * Check if there was a drawing change between annotation groups
   */
  private isDrawingChanged(previousGroup: AnnotationGroup, currentGroup: AnnotationGroup): boolean {
    return (
      previousGroup?.drawingId !== currentGroup?.drawingId &&
      previousGroup?.drawingId !== undefined &&
      currentGroup?.drawingId !== undefined
    );
  }

  /**
   * Check if an annotation was removed during undo
   */
  private wasAnnotationRemoved(previousGroup: AnnotationGroup, currentGroup: AnnotationGroup): boolean {
    return (previousGroup?.annotations?.length || -1) > (currentGroup?.annotations?.length || -1);
  }

  /**
   * Process connector removal based on annotation pattern
   */
  private processConnectorRemoval(
    annotationGroup: AnnotationGroup,
    length: number,
    line: LengthTakeoffLineAnnotation
  ): void {
    if (this.hasSufficientAnnotationsForBend(length)) {
      this.processBendConnector(annotationGroup, length, line);
    } else {
      this.automaticFittingsApi.removeLastConnector();
    }
  }

  /**
   * Check if there are enough annotations to form a bend
   */
  private hasSufficientAnnotationsForBend(length: number): boolean {
    return length >= 5;
  }

  /**
   * Process a potential bend connector
   */
  private processBendConnector(
    annotationGroup: AnnotationGroup,
    length: number,
    line: LengthTakeoffLineAnnotation
  ): void {
    const previousLine = annotationGroup.annotations[length - 4] as LengthTakeoffLineAnnotation;

    if (!previousLine?.counted) {
      return;
    }

    const bendAngle = this.automaticFittingsApi.getBendAngle(previousLine, line);

    if (bendAngle > 0) {
      this.automaticFittingsApi.removeLastConnector();
    }
  }
}
