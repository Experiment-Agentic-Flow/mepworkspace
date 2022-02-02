import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { select, Store, Action } from '@ngrx/store';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import * as GraphicalTakeoffFeature from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

@Injectable()
export class GraphicalTakeoffFacade {

  constructor(private readonly store: Store) {}

  saveAnnotations(annotationGroup: AnnotationGroup) {
    this.store.dispatch(GraphicalTakeoffActions.saveAnnotations({ annotationGroup: annotationGroup }));
  }
}
