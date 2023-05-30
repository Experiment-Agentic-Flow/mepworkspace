import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as QuickcountActions from './quickcount.actions';
import { QuickcountPartialState } from './quickcount.reducer';
import * as QuickcountSelectors from './quickcount.selectors';

@Injectable({
  providedIn: 'root',
})
export class QuickcountFacade {
  results$ = this.store.select(QuickcountSelectors.getResults);
  activeDrawingUrl$ = this.store.select(QuickcountSelectors.getActiveDrawingUrl);
  activeDrawingFileName$ = this.store.select(QuickcountSelectors.getActiveDrawingFileName);
  activeDrawingProcessId$ = this.store.select(QuickcountSelectors.getActiveDrawingProcessId);
  isProcessing$ = this.store.select(QuickcountSelectors.getIsProcessing);

  constructor(private store: Store<QuickcountPartialState>) {}

  processDrawing(drawingUrl: string, drawingFileName: string) {
    this.store.dispatch(QuickcountActions.processDrawing({ drawingUrl, drawingFileName }));
  }

  loadProcessResults(processId: string) {
    this.store.dispatch(QuickcountActions.loadProcessResult({ processId }));
  }
}
