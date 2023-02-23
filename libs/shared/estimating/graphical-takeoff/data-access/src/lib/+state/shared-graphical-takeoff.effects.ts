import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  DrawingsFacade,
  DrawingsAction,
  SetDrawingHasAnnotations,
  GetDrawingsWithAnnotations,
  SetDrawingHasNoAnnotations,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { fetch } from '@nrwl/angular';
import { Subject } from 'rxjs';
import { filter, skip, take, takeUntil } from 'rxjs/operators';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';

@Injectable()
export class SharedGraphicalTakeoffEffects implements OnInitEffects, OnDestroy {
  private readonly unsubscribe$ = new Subject();

  /** @deprecated generated code //TODO: replace or remove */
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff: [] });
        },
        // onError: (action, error) => {
        //   console.error('Error', error);
        //   return SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffFailure({ error });
        // },
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private store: Store<any>,
    private readonly annotationsFacade: AnnotationsFacade,
    private readonly drawingsFacade: DrawingsFacade
  ) {}

  ngrxOnInitEffects(): Action {
    this.updateDrawingHasAnnotationsOnAnnotationsSaved();
    this.updateDrawingHasAnnotationsOnAnnotationsDeleted();

    return SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff();
  }

  private updateDrawingHasAnnotationsOnAnnotationsSaved() {
    this.annotationsFacade.annotationsSaved$
      .pipe(
        takeUntil(this.unsubscribe$),
        skip(1),
        filter((saved) => Boolean(saved))
      )
      .subscribe((saved) => {
        if (!saved.drawingId) {
          // don't know exactly on which drawings the annotations were saved, so update all from server
          this.getDrawingsWithAnnotations();
        } else {
          this.store.dispatch(new SetDrawingHasAnnotations(saved.drawingId));
        }
      });
  }

  private updateDrawingHasAnnotationsOnAnnotationsDeleted() {
    this.annotationsFacade.annotationsDeleted$
      .pipe(
        takeUntil(this.unsubscribe$),
        skip(1),
        filter((deleted) => Boolean(deleted))
      )
      .subscribe((deleted) => {
        if (!deleted.drawingId) {
          // don't know exactly from which drawings the annotations were deleted, so update all from server
          this.getDrawingsWithAnnotations();
        } else if (deleted.drawingEmptied) {
          this.store.dispatch(new SetDrawingHasNoAnnotations(deleted.drawingId));
        }
      });
  }

  private getDrawingsWithAnnotations() {
    this.drawingsFacade.allDrawings$.pipe(take(1)).subscribe((drawings) => {
      const estimateId = drawings[0]?.estimateId;
      if (estimateId) {
        this.store.dispatch(new GetDrawingsWithAnnotations(estimateId));
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
