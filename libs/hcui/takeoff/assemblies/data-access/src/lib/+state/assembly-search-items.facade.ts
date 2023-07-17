import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyTakeoffAction } from '../..';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'any' })
export class AssemblySearchItemsFacade {
  assemblyItems$: Observable<AssemblyContentItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }

  assemblyFavoriteItemAdded(itemId: string, catalog: string){
    this.store.dispatch(AssemblyTakeoffAction.assemblyFavoriteItemAdded({itemId: itemId, catalog: catalog}));
  }

  assemblyLibraryItemAdded(itemId: string, catalog: string){
    this.store.dispatch(AssemblyTakeoffAction.assemblyLibraryItemAdded({itemId: itemId, catalog: catalog}));
  }

  assemblyCustomItemAdded(item: AssemblyContentItem){
    this.store.dispatch(AssemblyTakeoffAction.assemblyCustomItemAdded({item: item}));
  }
}
