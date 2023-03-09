import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import { editMetal, initializeShop, loadMetals, setSelectedMaterial } from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';
import { MetalReplaceRequest } from '@hcworkspace/shared/hvac/specifications/model';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) {}

  metals$ = this.store.select(hvacSpecificationsQuery.getMetals);
  selectedMaterialId$ = this.store.select(hvacSpecificationsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);

  editMetal(metalId: string, request: MetalReplaceRequest) {
    this.store.dispatch(editMetal({ payload: { metalId, request } }));
  }

  initializeShop(shopName: string) {
    this.store.dispatch(initializeShop({ shopName }));
  }

  loadMetals(shopId: string) {
    this.store.dispatch(loadMetals({ shopId }));
  }

  setSelectedMaterial(materialId: string) {
    this.store.dispatch(setSelectedMaterial({materialId}));
  }
}
