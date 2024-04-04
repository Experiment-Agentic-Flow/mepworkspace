import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Ngrx facade for AssemblyTakeoff
 * @remarks Exposes actions and state that consumers of assembly-takeoff are interested in
 */
@Injectable({ providedIn: 'root' })
export class AssemblyTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffAssembly(catalog: string, itemId: string, assemblyName?: string) {
    this.store.dispatch(AssemblyTakeoffAction.takeoffAssembly({ catalog, itemId, assemblyName }));
  }

  assemblySelectedForEdit(assembly: EstimateLineItem) {
    this.store.dispatch(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly }));
  }

  takeoffRecommendedAssembly(catalog: string, itemId: string, annotationGroup: AnnotationGroup) {
    this.store.dispatch(AssemblyTakeoffAction.takeoffRecommendedAssembly({ catalog, itemId, annotationGroup }));
  }
}
