import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ComponentStore } from '@ngrx/component-store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

export interface DrawingViewerState {
  selectedDrawingId: string;
}
@Injectable()
export class DrawingViewerStore extends ComponentStore<DrawingViewerState> {
  allDrawings: Drawing[];
  readonly unsubscribe = new Subject();

  constructor(private stateService: StateService) {
    super({ selectedDrawingId: '' });
    this.stateService.allDrawings$.pipe(takeUntil(this.unsubscribe)).subscribe((allDrawings) => {
      this.allDrawings = allDrawings;
    });
  }

  selectedDrawingId$: Observable<string> = this.select((state) => state.selectedDrawingId);
  selectedDrawing$: Observable<Drawing> = this.select((state) =>
    this.allDrawings.find((m) => m.id === state.selectedDrawingId)
  );

  updateSelectedDrawing = this.updater((state, drawingId: string) => ({
    ...state,
    selectedDrawingId: drawingId,
  }));

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
