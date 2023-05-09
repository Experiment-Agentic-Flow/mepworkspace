import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class AssemblyItemsFacade {
  assemblyItems$: Observable<ContentItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }
}
