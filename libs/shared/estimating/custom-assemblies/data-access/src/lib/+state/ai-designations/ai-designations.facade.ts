import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiDesignationsActions from './ai-designations.actions';
import { AssembliesPartialState } from '../assemblies.reducer';
import { aiDesignationsQuery } from './ai-designations.selectors';
import { Actions } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class AiDesignationsFacade {
  constructor(protected store: Store<AssembliesPartialState>, private actions$: Actions,) {}

  aiSchedules$ = this.store.select(aiDesignationsQuery.getAISchedules);
  showAISchedulesPreviewPanel = this.store.selectSignal(aiDesignationsQuery.getShowAISchedulesPreviewPanel);

  onDrawingThumbnailSelected(drawingId: string) {
    this.store.dispatch(AiDesignationsActions.getAISchedules({ drawingId }));
  }

   onShowHideAISChedulesPreviewPanelClicked() {
    this.store.dispatch(AiDesignationsActions.showAISchedulesPreviewPanel());
  }
}
