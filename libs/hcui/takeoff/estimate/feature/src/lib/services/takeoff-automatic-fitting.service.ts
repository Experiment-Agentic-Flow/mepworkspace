import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { BehaviorSubject, Subject, combineLatest, filter, map, pairwise, take, takeUntil } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Injectable()
export class TakeoffAutomaticFittingService {
  private isAutomaticFittingsFeature = false;
  private isTakeoffItemAssembly = false;
  private automaticFittingsEnabled = false;
  private shouldGenerateFittings$ = new BehaviorSubject<boolean>(false);
  private unsubscribeAutomaticFittings$ = new Subject<void>();

  constructor(private stateService: StateService) {
    this.stateService.featureAutomaticFittings$.pipe(take(1)).subscribe((featureAutomaticFittings) => {
      this.isAutomaticFittingsFeature = featureAutomaticFittings;
    });

    combineLatest([this.stateService.isFittingGenerationEnabled$, this.shouldGenerateFittings$])
      .pipe(
        filter(([isFittingGenerationEnabled, _]) => isFittingGenerationEnabled != null),
        map(([isFittingGenerationEnabled, shouldGenerateFittings]) => {
          //enable/disable AF process
          return isFittingGenerationEnabled && shouldGenerateFittings;
        }),
        takeUntilDestroyed()
      )
      .subscribe((enableAutomaticFittings) => {
        this.automaticFittingsEnabled = enableAutomaticFittings;
        if (enableAutomaticFittings) {
          this.updateConnectorsOnAnnotationDrawn();
          this.updateConnectorsOnAnnotationUndo();
        } else {
          this.unsubscribeAutomaticFittings$.next();
        }
      });
  }

  public initFittingsGeneration(takeoffItemMeasureType: ItemMeasureType, isTakeoffItemAssembly: boolean) {
    this.isTakeoffItemAssembly = isTakeoffItemAssembly;

    this.updateFittingsGeneration(takeoffItemMeasureType);
  }

  public updateFittingsGeneration(takeoffItemMeasureType: ItemMeasureType) {
    if (this.isAutomaticFittingsFeature) {
      this.shouldGenerateFittings$.next(
        takeoffItemMeasureType === ItemMeasureType.Length && !this.isTakeoffItemAssembly
      );
    }
  }

  public finalizeFittingGeneration() {
    if (this.automaticFittingsEnabled) {
      this.unsubscribeAutomaticFittings$.next();
      this.stateService.clearSolutionsFromState();
    }
  }

  public clearSolutions() {
    if (this.automaticFittingsEnabled) {
      this.stateService.clearSolutionsFromState();
    }
  }

  private updateConnectorsOnAnnotationDrawn() {
    //drawing a line segment
    this.stateService.currentAnnotation$
      .pipe(
        pairwise(),
        filter(
          ([prev, curr]) =>
            curr != null && curr.annotations.length > 2 && (prev?.annotations?.length || -1) < curr.annotations.length
        ),
        takeUntil(this.unsubscribeAutomaticFittings$)
      )
      .subscribe(([_, currentAnnotation]) => {
        const length = currentAnnotation.annotations.length;
        const connector = currentAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
        const line = currentAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

        if (connector.counted && line.counted) {
          this.stateService.addConnector(currentAnnotation.id, currentAnnotation.description, connector, line);
        }
      });
  }

  private updateConnectorsOnAnnotationUndo() {
    //undo of a line segment
    this.stateService.currentAnnotation$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => curr != null && (prev?.annotations?.length || -1) > (curr?.annotations?.length || -1)),
        takeUntil(this.unsubscribeAutomaticFittings$)
      )
      .subscribe(([previousAnnotation, _]) => {
        const length = previousAnnotation.annotations.length;
        const connector = previousAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
        const line = previousAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

        if (connector?.counted && line?.counted) {
          this.stateService.removeLastConnector();
        }
      });
  }
}
