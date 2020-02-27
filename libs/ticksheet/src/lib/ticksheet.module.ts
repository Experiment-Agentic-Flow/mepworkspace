import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import {
  DxDataGridModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDropDownBoxModule,
  DxListModule,
  DxPopupModule,
  DxFormModule,
  DxButtonModule,
  DxNumberBoxModule
} from 'devextreme-angular';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { RouterModule } from '@angular/router';
import { DrawingsModule } from '@hcworkspace/drawings';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';
import { TakeoffinstructComponent } from './components/takeoffinstruct/takeoffinstruct.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ContentDataModule } from '@hcworkspace/content-data';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AddTakeoffComponent } from './components/add-takeoff/add-takeoff.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
// export const ticksheetRoutes: Route[] = [{ path: '', component: TicksheetComponent, canActivate: [MepAuthGuard] }];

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
    DxNumberBoxModule,
    RouterModule,
    DxButtonModule,
    NgSelectModule,
    UtilsCommonModule,
    LuckinsModule,
    ContentDataModule,
    TranslocoModule,
    FeatureToggleModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    TakeoffTicksheetComponent,
    TicksheetTotalsComponent,
    JobItemComponent,
    NewSizeComponent,
    TakeoffinstructComponent,
    AddTakeoffComponent
  ]
 // exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent]
})
export class TicksheetModule {}
