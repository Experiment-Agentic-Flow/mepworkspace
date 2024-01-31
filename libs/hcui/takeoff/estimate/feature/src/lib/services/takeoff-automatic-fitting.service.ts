import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { BehaviorSubject, Subject, combineLatest, filter, map, pairwise, take, takeUntil, withLatestFrom } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Injectable()
export class TakeoffAutomaticFittingService {
  private isAssemblyItemTakeoff = false;
  isAutomaticFittings = false;
  automaticFittingsEnabled = false;
  shouldGenerateFittings$ = new BehaviorSubject<boolean>(false);
  unsubscribeAutomaticFittings$ = new Subject<void>();
  private takeoffStarted = new Subject<ActiveTakeoff>();
  takeoffStarted$ = this.takeoffStarted.asObservable();
  private takeoffFinished = new Subject<void>();
  takeoffFinished$ = this.takeoffFinished.asObservable();

  constructor(private stateService: StateService) {
    this.stateService.featureAutomaticFittings$.pipe(take(1)).subscribe((featureAutomaticFittings) => {
      this.isAutomaticFittings = featureAutomaticFittings;
    });

    this.stateService.measureTypeChanged$.pipe(takeUntilDestroyed()).subscribe((takeoff) => {
      this.shouldGenerateFittings$.next(takeoff.measureType === ItemMeasureType.Length && !this.isAssemblyItemTakeoff);
    });

    this.stateService.takeoffQuantityCleared$
      .pipe(
        withLatestFrom(this.stateService.isFittingGenerationEnabled$),
        filter(([_, isFittingGenerationEnabled]) => !!isFittingGenerationEnabled && this.automaticFittingsEnabled),
        takeUntilDestroyed()
      )
      .subscribe(() => this.stateService.clearSolutionsFromState());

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
        if (enableAutomaticFittings) {
          this.updateConnectorsOnAnnotationDrawn();
          this.updateConnectorsOnAnnotationUndo();
          this.automaticFittingsEnabled = true;
        } else {
          this.automaticFittingsEnabled = false;
          this.unsubscribeAutomaticFittings$.next();
        }
      });

    //createRunOnTakeoffStartedSubscription
    this.stateService.takeoffStarted$.pipe(takeUntilDestroyed()).subscribe((takeoff) => {
      //emit takeoffStarted event, graphical-takeoff must take some additional actions
      this.takeoffStarted.next(takeoff);

      this.isAssemblyItemTakeoff = takeoff.isAssembly === true;

      if (this.isAutomaticFittings) {
        this.shouldGenerateFittings$.next(
          takeoff.measureType === ItemMeasureType.Length && !this.isAssemblyItemTakeoff
        );
      }
    });

    //resetOnTakeoffFinishedSubscription
    this.stateService.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      //emit takeoffFinished event; graphical-takeoff must take some additional actions
      this.takeoffFinished.next();

      if (this.automaticFittingsEnabled && this.isAutomaticFittings) {
        this.unsubscribeAutomaticFittings$.next();
        this.stateService.clearSolutionsFromState();
      }
    });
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
