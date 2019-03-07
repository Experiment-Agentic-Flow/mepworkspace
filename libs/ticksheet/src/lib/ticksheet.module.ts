import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxListModule, DxPopupModule, DxFormModule, DxButtonModule, DxResizableModule  } from 'devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { Route, RouterModule } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
// import { StoreModule } from '@ngrx/store';
// import { EffectsModule } from '@ngrx/effects';
// import {tickSheetInitialState as lineItemsInitialState, lineItemsReducer } from '@hcworkspace/persist';
// import { LineItemsEffects } from '@hcworkspace/persist';
// import { LineItemsFacade } from '@hcworkspace/persist';
import { TicksheetComponent } from './containers/ticksheet/ticksheet.component';
import { DrawingsModule } from '@hcworkspace/drawings';
import { NewItemComponent } from './components/new-item/new-item.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { SearchItemComponent } from './components/search-item/search-item.component';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';

export const ticksheetRoutes: Route[] = [
  {path: '', component: TicksheetComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    DrawingsModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxDropDownBoxModule,
    DxListModule,
    DxPopupModule,
    DxFormModule,
    RouterModule,
    DxButtonModule,
    DxResizableModule,
    NgSelectModule,
    // StoreModule.forFeature('lineItems', lineItemsReducer, { initialState: lineItemsInitialState }),
    // EffectsModule.forFeature([LineItemsEffects])
  ],
  declarations: [TakeoffTicksheetComponent, TicksheetTotalsComponent, TicksheetComponent, NewItemComponent, SearchItemComponent, JobItemComponent, NewSizeComponent],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent],
})

export class TicksheetModule {}

