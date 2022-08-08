import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ComponentStore } from '@ngrx/component-store';
import { EMPTY, Observable } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

export interface DrawingViewerState {
  drawingsList: Drawing[];
  selectedDrawingId: string;
}
@Injectable()
export class DrawingViewerStore extends ComponentStore<DrawingViewerState> {
  constructor(
    private stateService: StateService,
    private toastService: ToastService
  ) {
    super({ drawingsList: [], selectedDrawingId: '' });
  }

  drawingsList$: Observable<Drawing[]> = this.select((state) => state.drawingsList);
  selectedDrawingId$: Observable<string> = this.select((state) => state.selectedDrawingId);
  selectedDrawing$: Observable<Drawing> = this.select((state) =>
    state.drawingsList.find((m) => m.id === state.selectedDrawingId)
  );

  loadDrawingsForEstimate = this.effect((estimateId$: Observable<string>) => {
    return estimateId$.pipe(
      switchMap((id) =>
        this.stateService.getDrawingsForEstimate(id).pipe(
          tap({
            next: (drawingsList: Drawing[]) => this.updateDrawings(drawingsList),
            error: (e) => {
              this.toastService.error(e);
            },
          }),
          catchError(() => EMPTY)
        )
      )
    );
  });

  updateSelectedDrawing = this.updater((state, drawingId: string) => ({
    ...state,
    selectedDrawingId: drawingId,
  }));

  updateDrawings = this.updater((state, drawingsList: Drawing[]) => ({
    ...state,
    drawingsList,
  }));
}
