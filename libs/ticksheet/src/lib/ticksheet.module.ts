import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxListModule, DxPopupModule, DxFormModule, DxButtonModule } from 'devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { Route, RouterModule } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/authenticate';
import { TicksheetComponent } from './containers/ticksheet/ticksheet.component';
import { DrawingsModule } from '@hcworkspace/drawings';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { SearchItemComponent } from './components/search-item/search-item.component';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';
import { TakeoffinstructComponent } from './components/takeoffinstruct/takeoffinstruct.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpluckinsinterceptService } from '@hcworkspace/persist';
export const ticksheetRoutes: Route[] = [
  {path: '', component: TicksheetComponent, canActivate: [MepAuthGuard]}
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
    NgSelectModule,
    UtilsCommonModule
  ],
  declarations: [TakeoffTicksheetComponent, TicksheetTotalsComponent, TicksheetComponent, SearchItemComponent, JobItemComponent, NewSizeComponent, TakeoffinstructComponent],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent],
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpluckinsinterceptService,
    multi: true
  },
],
})

export class TicksheetModule {}

