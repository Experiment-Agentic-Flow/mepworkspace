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
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';

@Injectable()
export class TakeoffAutomaticFittingService {
  private isTakeoffItemAssembly = false;
  private automaticFittingsProcessEnabled = false;
  private shouldGenerateFittings$ = new BehaviorSubject<boolean>(false);
  readonly isAutomaticFittingsFeature: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_AutomaticFittings);

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private annotationsApi: AnnotationsApi,
    private automaticFittingsApi: AutomaticFittingsApi
  ) {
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
        this.automaticFittingsApi.addConnector(connector, line, {id: currentAnnotation.id, description: currentAnnotation.description});
      }
    }
  }

  //undo of a line segment
  private updateConnectorsOnAnnotationUndo(previousAnnotation: AnnotationGroup, currentAnnotation: AnnotationGroup) {
    if ((previousAnnotation?.annotations?.length || -1) > (currentAnnotation?.annotations?.length || -1)) {
      const length = previousAnnotation.annotations.length;
      const connector = previousAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
      const line = previousAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

      // Only remove the connector if it actually generated a bend (with angle >= 22.5 degrees)
      if (connector?.counted && line?.counted) {
        // We need to check if the removed point actually created a bend
        // If there are at least 3 points (2 lines), check if the angle between them would generate a bend
        if (length >= 4) {
          // Get the line before the current line to check if there was a bend
          const previousLine = previousAnnotation.annotations[length - 3] as LengthTakeoffLineAnnotation;

          if (previousLine?.counted) {
            // Calculate the angle between the two lines using the same logic as
            // AutomaticFittingsSolverService.getBendAngle

            const vector1 = {
              X: +previousLine.x2 - +previousLine.x1,
              Y: +previousLine.y2 - +previousLine.y1
            };

            const vector2 = {
              X: +line.x2 - +line.x1,
              Y: +line.y2 - +line.y1
            };

            // Normalize vectors
            const normalizeVector = (v: { X: number, Y: number }) => {
              const length = Math.sqrt(v.X * v.X + v.Y * v.Y);
              if (length > 0.000001) {
                v.X = v.X / length;
                v.Y = v.Y / length;
              }
            };

            normalizeVector(vector1);
            normalizeVector(vector2);

            // Calculate dot product
            let dotProduct = vector1.X * vector2.X + vector1.Y * vector2.Y;

            // Clamp dot product to [-1, 1]
            if (dotProduct < -1.0) {
              dotProduct = -1.0;
            } else if (dotProduct > 1.0) {
              dotProduct = 1.0;
            }

            // Get angle in radians
            const angle = Math.acos(dotProduct);

            // Convert to degrees
            const angleDegrees = Math.round(57.295779513 * angle);

            // Apply the same threshold logic as AutomaticFittingsSolverService
            const shouldHaveBend = angleDegrees >= 22.5;

            // Only remove the connector if the angle is above the threshold for creating a bend
            if (shouldHaveBend) {
              this.automaticFittingsApi.removeLastConnector();
            }
          }
        } else {
          // Not enough points to create a bend, so we should remove the connector
          // as it must be a simple connector without a bend
          this.automaticFittingsApi.removeLastConnector();
        }
      }
    }
  }
}
