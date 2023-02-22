import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ComponentStore } from '@ngrx/component-store';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

export interface DrawingListPanelState {
  selectedDrawingId: string;
}
@Injectable()
export class DrawingListPanelStore extends ComponentStore<DrawingListPanelState> {
  constructor(private stateService: StateService) {
    super({ selectedDrawingId: '' });
  }

  updateSelectedDrawing = this.updater((state, drawingId: string) => ({
    ...state,
    selectedDrawingId: drawingId,
  }));
}
