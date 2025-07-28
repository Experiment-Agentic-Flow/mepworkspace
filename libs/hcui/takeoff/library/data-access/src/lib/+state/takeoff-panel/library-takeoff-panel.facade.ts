import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LibraryTakeoffAction from '../library-takeoff.actions';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Ngrx facade that exposes state that is relevant for the LibraryTakeoffPanelComponent
 * @remarks 
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class LibraryTakeoffPanelFacade {

  constructor(private store: Store<any>) {
  }

  takeoffCommitted(annotationGroups?: AnnotationGroup[] | null) {
    this.store.dispatch(LibraryTakeoffAction.takeoffCommitted({ annotationGroups }));
  }
}
