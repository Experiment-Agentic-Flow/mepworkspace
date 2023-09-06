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
  connectorToSolve$ = this.store.select(automaticFittingsQuery.getConnectorToSolve);
  lineSegments$ = this.store.select(automaticFittingsQuery.getLineSegments);
  fittingsSolutions$ = this.store.select(automaticFittingsQuery.getFittingsSolutions);

  constructor(private readonly store: Store) {}

  setNodeSolverResults(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeResponse }));
  }

  addConnector(connector: LengthTakeoffCircleAnnotation, lineSegment: LengthTakeoffLineAnnotation, groupInformation: {id: string, description: string}) {
    this.store.dispatch(AutomaticFittingsActions.addConnector({ connector: connector, lineSegment: lineSegment, groupInformation: groupInformation }));
  }

  removeLastConnector() {
    this.store.dispatch(AutomaticFittingsActions.removeLastConnector());
  }

  clearSolutionsFromState() {
    this.store.dispatch(AutomaticFittingsActions.clearSolutions());
  }
}
