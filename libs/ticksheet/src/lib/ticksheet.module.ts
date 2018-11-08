import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DetachedTicksheetComponent } from './components/detached-ticksheet/detached-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule } from 'node_modules/devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';

export const ticksheetRoutes: Route[] = [
  {path: '', component: TakeoffTicksheetComponent, canActivate: [AuthguardService]}
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule
  ],
  declarations: [TakeoffTicksheetComponent, DetachedTicksheetComponent, TicksheetTotalsComponent],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent]
})
export class TicksheetModule {}
