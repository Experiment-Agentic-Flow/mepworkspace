import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';
import { SettingsService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import {
  DxDataGridModule,
  DxColorBoxModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxDropDownBoxModule,
  DxTreeViewModule,
  DxTooltipModule,
  DxPopupModule,
  DxButtonModule,
  DxListModule,
  DxFormModule,
  DxNumberBoxModule,
} from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Route, RouterModule } from '@angular/router';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { DetachedTicksheetComponent } from './containers/detached/detached-ticksheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';
import { TakeoffInstructComponent } from './components/takeoff-instruct/takeoff-instruct.component';
import { AddTakeoffComponent } from './components/add-takeoff/add-takeoff.component';
import { ContentSearchDialogComponent } from './components/content-search-dialog/content-search-dialog.component';

import { HcuiLegacyLuckinsModule } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { HcuiLegacyContentDataModule } from '@hcworkspace/hcui/legacy/content-data';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
export const takeoffRoutes: Route[] = [{ path: '', component: TakeoffComponent, canActivate: [MepAuthenticateGuard] }];

export const ticksheetRoutes: Route[] = [
  { path: '', component: DetachedTicksheetComponent, canActivate: [MepAuthenticateGuard] },
];

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxColorBoxModule,
    DxSelectBoxModule,
    DxTextBoxModule,
    DxPopupModule,
    DxButtonModule,
    FormsModule,
    DxDropDownBoxModule,
    DxTreeViewModule,
    DxTooltipModule,
    RouterModule,
    HttpClientModule,
    SharedLegacyUtilsCommonModule,
    SharedCanvasFrameworkFeatureModule,
    DxListModule,
    DxFormModule,
    DxNumberBoxModule,
    NgSelectModule,
    HcuiLegacyLuckinsModule,
    HcuiLegacyContentDataModule,
    SharedContentSearchFeatureModule,
    TranslocoModule,
    FeatureToggleModule,
    TranslocoLocaleModule.forRoot(),
    HcuiContentProvidersFeatureModule,
    SharedDrawingsFeatureModule,
    SharedLegacyUiModule,
  ],
  declarations: [
    ContentSearchDialogComponent,
    TakeoffComponent,
    DetachedTicksheetComponent,
    TakeoffTicksheetComponent,
    TicksheetTotalsComponent,
    JobItemComponent,
    NewSizeComponent,
    TakeoffInstructComponent,
    AddTakeoffComponent,
  ],
  providers: [SettingsService],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent],
})
export class HcuiLegacyTakeoffFeatureModule {}
