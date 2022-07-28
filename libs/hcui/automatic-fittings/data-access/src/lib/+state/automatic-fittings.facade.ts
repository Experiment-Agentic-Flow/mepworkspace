import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { Store } from '@ngrx/store';

import * as AutomaticFittingsActions from './automatic-fittings.actions';

@Injectable()
export class AutomaticFittingsFacade {
  constructor(private readonly store: Store) {}

  getSolutionFromNodeSolver(jsonNode: any, connectorPoint: Annotation, estimateLineItem: EstimateLineItem, bendAngle: number) {
    this.store.dispatch(AutomaticFittingsActions.getSolutionFromNodeSolver({ jsonNode: jsonNode, connectorPoint: connectorPoint, estimateLineItem: estimateLineItem, bendAngle: bendAngle }));
  }
}
