import { Injectable } from '@angular/core';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class AssemblyTakeoffFacade {
  assemblyType$: Observable<AssemblyType>;

  constructor(private store: Store<any>) {
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
  }

  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.contentSelected({ catalog, itemId }));
  }

  takeoffCommitted() {
    this.store.dispatch(AssemblyTakeoffAction.takeoffCommitted());
  }
  
  countChanged(count) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyCountChanged({ count: count } ));
  }

  lengthChanged(length) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyLengthChanged({ length: length }));
  }
}
