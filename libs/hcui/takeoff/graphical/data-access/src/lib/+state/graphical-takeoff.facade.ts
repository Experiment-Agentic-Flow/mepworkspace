import { inject, Injectable } from '@angular/core';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffPartialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffFacade {
  private readonly store = inject(Store<GraphicalTakeoffPartialState>);

  saveAnnotationsSuccess$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsSuccess);
  saveAnnotationsFailure$: Observable<boolean> = this.store.select(GraphicalTakeoffSelectors.getSaveAnnotationsFailure);

  initializeStateForCreateLineItemsAnnotation() {
    this.store.dispatch(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
  }

  updateTakeoff(updateTakeoffInformation: UpdateTakeoffSagaRequest) {
    this.store.dispatch(GraphicalTakeoffActions.updateTakeoff({ updateTakeoffInformation }));
  }

  commitDesignationTakeoff(resultsToDraw: ResultsToDraw, itemId: string, name: string) {
    this.store.dispatch(GraphicalTakeoffActions.designationDrawAndCommit({ resultsToDraw, itemId, name }));
  }
 
}
