import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ComponentStore } from '@ngrx/component-store';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

export interface DetachedGraphicalTakeoffState {
  selectedDrawingId: string;
}
@Injectable()
export class DetachedGraphicalTakeoffStore extends ComponentStore<DetachedGraphicalTakeoffState> {
  constructor(private stateService: StateService) {
    super({ selectedDrawingId: '' });
  }

  selectedDrawingId$: Observable<string> = this.select((state) => state.selectedDrawingId);

  selectedDrawing$: Observable<Drawing> = combineLatest([this.stateService.allActiveDrawings$, this.selectedDrawingId$]).pipe(
    map(([allDrawings, selectedDrawingId]) => {
      return allDrawings.find((drawing) => drawing.id === selectedDrawingId);
    })
  );

  updateSelectedDrawing = this.updater((state, drawingId: string) => ({
    ...state,
    selectedDrawingId: drawingId,
  }));
}
