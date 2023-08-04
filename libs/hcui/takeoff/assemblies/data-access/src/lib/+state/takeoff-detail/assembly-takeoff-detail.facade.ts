import { Injectable } from '@angular/core';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

/**
 * Ngrx facade that exposes state that is relevant for the AssemblyTakeoffDetailComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class AssemblyTakeoffDetailFacade {
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyItems$: Observable<AssemblyContentItem[]>;
  assemblyType$: Observable<AssemblyType>;
  assemblyCatalog$: Observable<string>;

  constructor(private store: Store<any>) {
    this.assemblyCount$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCount);
    this.assemblyLength$ = this.store.select(AssemblyTakeoffQuery.getAssemblyLength);
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
    this.assemblyCatalog$ = this.store.select(AssemblyTakeoffQuery.getAssemblyCatalog);
  }

  countChanged(count: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyCountChanged({ count: count }));
  }

  lengthChanged(length: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyLengthChanged({ length: length }));
  }
}
