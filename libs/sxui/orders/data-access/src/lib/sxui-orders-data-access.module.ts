import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromOrders from './+state/orders.reducer';
import { OrdersEffects } from './+state/orders.effects';
import { OrdersFacade } from './+state/orders.facade';
import { OrdersDataAccessConfig } from './config/orders-data-access.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromOrders.ORDERS_FEATURE_KEY, fromOrders.reducer),
    EffectsModule.forFeature([OrdersEffects]),
  ],
  providers: [OrdersFacade],
})
export class SxuiOrdersDataAccessModule {
  static forRoot(config: OrdersDataAccessConfig): ModuleWithProviders<SxuiOrdersDataAccessModule> {
    return {
      ngModule: SxuiOrdersDataAccessModule,
      providers: [{ provide: OrdersDataAccessConfig, useValue: config }],
    };
  }
}
