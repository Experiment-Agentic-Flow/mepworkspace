import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DetachedTicksheetComponent } from './components/detached-ticksheet/detached-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {tickSheetInitialState as lineItemsInitialState, lineItemsReducer } from '@hcworkspace/persist';
import { LineItemsEffects } from '@hcworkspace/persist';
import { LineItemsFacade } from '@hcworkspace/persist';

export const ticksheetRoutes: Route[] = [
  {path: '', component: TakeoffTicksheetComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    StoreModule.forFeature('lineItems', lineItemsReducer, { initialState: lineItemsInitialState }),
    EffectsModule.forFeature([LineItemsEffects])
  ],
  declarations: [TakeoffTicksheetComponent, DetachedTicksheetComponent, TicksheetTotalsComponent],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent],
  providers: [LineItemsFacade]
})

export class TicksheetModule {}

