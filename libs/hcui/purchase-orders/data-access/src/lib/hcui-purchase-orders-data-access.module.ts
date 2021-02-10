import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { PurchaseOrdersEffects } from './+state/purchase-orders.effects';
import {
  initialPurchaseOrdersState,
  purchaseOrdersReducer,
  PURCHASE_ORDERS_FEATURE_KEY,
} from './+state/purchase-orders.reducer';
import { PurchaseOrdersConfig } from './config/purchase-orders.config';
import { PurchaseOrdersService } from './services/purchase-orders.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PURCHASE_ORDERS_FEATURE_KEY, purchaseOrdersReducer, {
      initialState: initialPurchaseOrdersState,
    }),
    EffectsModule.forFeature([PurchaseOrdersEffects]),
  ],
  providers: [PurchaseOrdersService],
})
export class HcuiPurchaseOrdersDataAccessModule {
  static forRoot(config: PurchaseOrdersConfig): ModuleWithProviders<HcuiPurchaseOrdersDataAccessModule> {
    return {
      ngModule: HcuiPurchaseOrdersDataAccessModule,
      providers: [{ provide: PurchaseOrdersConfig, useValue: config }],
    };
  }
}
