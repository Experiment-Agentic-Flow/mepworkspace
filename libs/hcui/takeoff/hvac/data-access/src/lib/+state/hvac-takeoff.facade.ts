import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({ providedIn: 'root' })
export class HvacTakeoffFacade {
  constructor(private store: Store<any>) {}

  contentSelected(catalog: string, itemId: string) {
    this.store.dispatch(HvacTakeoffAction.contentSelected({ catalog, itemId }));
  }

  takeoffCommitted(annotationGroups?: AnnotationGroup[] | null) {
    this.store.dispatch(HvacTakeoffAction.takeoffCommitted({ annotationGroups }));
  }
}
