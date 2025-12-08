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

  /**
   * Process connector addition when new annotations are drawn
   */
  private updateConnectorsOnAnnotationDrawn(previousAnnotation: AnnotationGroup, currentAnnotation: AnnotationGroup) {
    if (!this.wasAnnotationAdded(previousAnnotation, currentAnnotation)) {
      return;
    }

    if (currentAnnotation.annotations.length <= 2) {
      return;
    }

    const length = currentAnnotation.annotations.length;
    const connector = currentAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
    //first line drawn that is linked to a connector
    const firstLine = currentAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

    this.addNextConnector(connector, firstLine, currentAnnotation);
  }

  /**
   * Add connector for a drawn line segment
   */
  private addNextConnector(
    connector: LengthTakeoffCircleAnnotation,
    line: LengthTakeoffLineAnnotation,
    annotationGroup: AnnotationGroup
  ): void {
    if (!line?.counted) {
      return;
    }

    const groupMetadata = {
      id: annotationGroup.id,
      description: annotationGroup.description,
    };

    if (connector?.counted) {
      this.automaticFittingsApi.addConnector(connector, line, groupMetadata);
    } else {
      this.automaticFittingsApi.addConnector(null, line, groupMetadata);
    }
  }

  /**
   * Check if an annotation was added (annotation count increased)
   */
  private wasAnnotationAdded(previousGroup: AnnotationGroup, currentGroup: AnnotationGroup): boolean {
    return (previousGroup?.annotations?.length || -1) < (currentGroup?.annotations?.length || -1);
  }

  /**
   * Process undo operations on annotations by removing connectors if needed
   */
  private updateConnectorsOnAnnotationUndo(previousGroup: AnnotationGroup, currentGroup: AnnotationGroup) {
    if (!this.wasAnnotationRemoved(previousGroup, currentGroup)) {
      return;
    }

    const length = previousGroup.annotations.length;
    //first line removed on undo that is linked to a connector
    const firstLine = previousGroup.annotations[length - 2] as LengthTakeoffLineAnnotation;

    if (!firstLine?.counted) {
      return;
    }

    const hasBend = this.shouldRemoveConnectorWithBend(previousGroup, length, firstLine);
    this.automaticFittingsApi.removeLastConnector(hasBend);
  }

  /**
   * Determine if connector removal should include a bend based on annotation pattern
   */
  private shouldRemoveConnectorWithBend(
    annotationGroup: AnnotationGroup,
    length: number,
    currentLine: LengthTakeoffLineAnnotation
  ): boolean {
    if (length < 5) {
      return false;
    }

    const connector = annotationGroup.annotations[length - 3] as LengthTakeoffCircleAnnotation;
    if (!connector?.counted) {
      return false;
    }

    //second line that is linked to a connector
    const secondLine = annotationGroup.annotations[length - 4] as LengthTakeoffLineAnnotation;
    if (!secondLine?.counted) {
      return false;
    }

    const bendAngle = this.automaticFittingsApi.getBendAngle(secondLine, currentLine);
    return bendAngle > 0;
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
}
