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
        filter(() => this.automaticFittingsProcessEnabled),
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
    const point = currentAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
    const line = currentAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

    const groupMetadata = {
      id: currentAnnotation.id,
      description: currentAnnotation.description,
    };

    const connector = point.counted ? point : null;
    const lineConnection = line.counted ? line : null;
    this.automaticFittingsApi.addConnector(connector, lineConnection, groupMetadata);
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

    const hasBend = this.shouldRemoveConnectorWithBend(previousGroup);
    
    const lastConnectorRemoved = previousGroup.annotations[previousGroup.annotations.length - 1] as LengthTakeoffCircleAnnotation;
    const connectorId = lastConnectorRemoved.counted ? lastConnectorRemoved.id : null;
    const lastLineRemoved = previousGroup.annotations[previousGroup.annotations.length - 2] as LengthTakeoffLineAnnotation;
    const lineId = lastLineRemoved.counted ? lastLineRemoved.id : null;
    this.automaticFittingsApi.removeLastConnector(hasBend, connectorId, lineId);

    let nextConnector: LengthTakeoffCircleAnnotation = null;
    if(currentGroup?.annotations.length > 1) {
      const connectorToSolveAfterUndo = currentGroup.annotations[currentGroup.annotations.length - 1] as LengthTakeoffCircleAnnotation;
      nextConnector = connectorToSolveAfterUndo?.counted ? connectorToSolveAfterUndo : null;
    }
    this.automaticFittingsApi.setNextConnector(nextConnector);
  }

  /**
   * Determine if connector removal should include a bend based on annotation pattern
   */
  private shouldRemoveConnectorWithBend(
    annotationGroup: AnnotationGroup
  ): boolean {
    const length = annotationGroup.annotations.length;

    if (length < 5) {
      return false;
    }

    const connector = annotationGroup.annotations[length - 3] as LengthTakeoffCircleAnnotation;
    if (!connector?.counted) {
      return false;
    }

    const line1 = annotationGroup.annotations[length - 4] as LengthTakeoffLineAnnotation;
    if (!line1?.counted) {
      return false;
    }
    
    const line2 = annotationGroup.annotations[length - 2] as LengthTakeoffLineAnnotation;
    if (!line2?.counted) {
      return false;
    }

    const bendAngle = this.automaticFittingsApi.getBendAngle(line1, line2);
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
