import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import * as hvacSpecificationsActions from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { Gauge, UpdateMetalRequest } from '@hcworkspace/shared/hvac/specifications/model';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) { }

  metals$ = this.store.select(hvacSpecificationsQuery.getMetals);
  gauges$ = this.store.select(hvacSpecificationsQuery.getGauges);
  selectedMaterialId$ = this.store.select(hvacSpecificationsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);

  editMetal(metalId: string, request: UpdateMetalRequest) {
    this.store.dispatch(hvacSpecificationsActions.editMetal({ payload: { metalId, request } }));
  }

  initializeShop(shopName: string) {
    this.store.dispatch(hvacSpecificationsActions.initializeShop({ shopName }));
  }

  loadMetals(shopId: string) {
    this.store.dispatch(hvacSpecificationsActions.loadMetals({ shopId }));
  }

  setGauges(gauges: Gauge[]) {
    this.store.dispatch(hvacSpecificationsActions.setGauges({ gauges }));
  }

  setSelectedMaterial(materialId: string) {
    this.store.dispatch(hvacSpecificationsActions.setSelectedMaterial({ materialId }));
  }
}
