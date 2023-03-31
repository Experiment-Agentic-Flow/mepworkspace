import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacStandardsPartialState } from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { Gauge, UpdateMetalRequest } from '@hcworkspace/shared/hvac/standards/model';

@Injectable({ providedIn: 'root' })
export class HvacStandardsFacade {
  constructor(private store: Store<HvacStandardsPartialState>) { }

  metals$ = this.store.select(hvacStandardsQuery.getMetals);
  gauges$ = this.store.select(hvacStandardsQuery.getGauges);
  selectedMaterialId$ = this.store.select(hvacStandardsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacStandardsQuery.getSelectedShopId);

  editMetal(metalId: string, request: UpdateMetalRequest) {
    this.store.dispatch(hvacStandardsActions.editMetal({ payload: { metalId, request } }));
  }

  initializeShop(shopName: string) {
    this.store.dispatch(hvacStandardsActions.initializeShop({ shopName }));
  }

  loadMetals(shopId: string) {
    this.store.dispatch(hvacStandardsActions.loadMetals({ shopId }));
  }

  setGauges(gauges: Gauge[]) {
    this.store.dispatch(hvacStandardsActions.setGauges({ gauges }));
  }

  setSelectedMaterial(materialId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedMaterial({ materialId }));
  }
}
