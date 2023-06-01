import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable({ providedIn: 'any' })
export class AssemblyItemsFacade {
  assemblyItems$: Observable<AssemblyContentItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }
}
