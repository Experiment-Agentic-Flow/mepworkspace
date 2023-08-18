import { Injectable } from '@angular/core';
import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Store } from '@ngrx/store';
import * as ToggleQuery from './automatic-fittings-toggle/automatic-fittings-toggle.selectors';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsFacade {
  isFittingGenerationEnabled$ = this.store.select(ToggleQuery.getIsFittingGenerationEnabled);
  nodeSolverResults$ = this.store.select(automaticFittingsQuery.getNodeSolverResults);
  nextConnector$ = this.store.select(automaticFittingsQuery.getNextConnector);
  lineSegments$ = this.store.select(automaticFittingsQuery.getLineSegments);

  constructor(private readonly store: Store) {}

  setNodeSolverResults(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeResponse }));
  }

  addConnector(connector: LengthTakeoffCircleAnnotation, lineSegments: LengthTakeoffLineAnnotation[], groupInformation: {id: string, description: string}) {
    this.store.dispatch(AutomaticFittingsActions.addConnector({ connector: connector, lineSegments: lineSegments, groupInformation: groupInformation }));
  }

  removeLastConnector() {
    this.store.dispatch(AutomaticFittingsActions.removeLastConnector());
  }

  clearSolutionsFromState() {
    this.store.dispatch(AutomaticFittingsActions.clearSolutions());
  }
}
