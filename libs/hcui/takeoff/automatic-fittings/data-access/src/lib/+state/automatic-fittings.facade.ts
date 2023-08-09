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
  nextBendConnector$ = this.store.select(automaticFittingsQuery.getNextBend);
  lines$ = this.store.select(automaticFittingsQuery.getLines);

  constructor(private readonly store: Store) {}

  setNodeSolverResults(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeResponse }));
  }

  addConnector(connector: LengthTakeoffCircleAnnotation, lines: LengthTakeoffLineAnnotation[], groupInformation: {id: string, description: string}) {
    this.store.dispatch(AutomaticFittingsActions.addConnector({ connector: connector, lines: lines, groupInformation: groupInformation }));
  }

  removeLastConnector() {
    this.store.dispatch(AutomaticFittingsActions.removeLastConnector());
  }

  setNextBendConnector(nextBendConnector: LengthTakeoffCircleAnnotation) {
    this.store.dispatch(AutomaticFittingsActions.setNextBendConnector({ nextBendConnector: nextBendConnector }));
  }
}
