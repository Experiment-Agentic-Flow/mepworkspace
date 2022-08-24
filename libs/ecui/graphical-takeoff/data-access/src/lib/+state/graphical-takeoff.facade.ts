import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Store } from '@ngrx/store';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

@Injectable()
export class GraphicalTakeoffFacade {
  constructor(private readonly store: Store) {}

  saveAnnotations(annotationGroup: AnnotationGroup) {
    this.store.dispatch(GraphicalTakeoffActions.saveAnnotations({ annotationGroup: annotationGroup }));
  }
}
