import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model'
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class AssemblyItemsFacade {
  assemblyItems$: Observable<EstimateLineItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }
}
