import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from 'devextreme/data';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class AssemblyItemsFacade {
  assemblyType$: Observable<EstimateLineItem>;

  constructor(private store: Store<any>) {
    this.assemblyType$ = this.store.select(AssemblyTakeoffQuery.getAssemblyType);
  }
}
