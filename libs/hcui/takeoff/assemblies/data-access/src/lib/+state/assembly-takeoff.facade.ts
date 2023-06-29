import { Injectable } from '@angular/core';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({ providedIn: 'any' })
export class AssemblyTakeoffFacade {
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyItems$: Observable<AssemblyContentItem[]>;
  assemblyType$: Observable<AssemblyType>;

  constructor(private store: Store<any>) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }

  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.contentSelected({ catalog, itemId }));
  }

  takeoffCommitted() {
    this.store.dispatch(AssemblyTakeoffAction.takeoffCommitted());
  }

  countChanged(count: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyCountChanged({ count: count }));
  }

  lengthChanged(length: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyLengthChanged({ length: length }));
  }

  typeChanged(assemblyType: AssemblyType) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyTypeChanged({ assemblyType: assemblyType }));
  }

  addAssemblyComponentItem(assemblyItem: EstimateLineItem, assemblyType) {
    this.store.dispatch(AssemblyTakeoffAction.addAssemblyComponentItem({ updates: { assemblyItem: assemblyItem, assemblyType: assemblyType } }));
  }
}
