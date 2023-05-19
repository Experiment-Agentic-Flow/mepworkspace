import { Injectable } from '@angular/core';
import { AssemblyType, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class AssemblyTakeoffFacade {
  assemblyCount$: Observable<number>;
  assemblyLength$: Observable<number>;
  assemblyItems$: Observable<ContentItem[]>;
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

  countChanged(count) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyCountChanged({ count: count } ));
  }

  lengthChanged(length) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyLengthChanged({ length: length }));
  }

  quantityChanged(count?: number, length?: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyQuantityChanged({ count: count, length: length }));
  }
}
