import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyTakeoffAction } from '../..';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'any' })
export class AssemblyItemsFacade {
  assemblyItems$: Observable<AssemblyContentItem[]>;

  constructor(private store: Store<any>) {
    this.assemblyItems$ = this.store.select(AssemblyTakeoffQuery.getAssemblyItems);
  }

  itemsFrequencyChanged(itemId: string, howOften: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: itemId, frequency: howOften }));    
  }

  itemsCountChanged(itemId: string, howMany: number) {
    this.store.dispatch(AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: itemId, count: howMany }));
  }

  measureTypeChanged(itemId: string, measureType: ItemMeasureType){
    this.store.dispatch(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: itemId, measureType: measureType}))
  }

  assemblyItemDeleted(itemId){
    this.store.dispatch(AssemblyTakeoffAction.assemblyItemDeleted({itemId: itemId}));
  }
}
