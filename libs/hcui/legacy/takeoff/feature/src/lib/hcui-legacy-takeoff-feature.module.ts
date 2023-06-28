import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiLegacyContentDataModule } from '@hcworkspace/hcui/legacy/content-data';
import { HcuiLegacyLuckinsModule } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { SettingsService } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxColorBoxModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxFormModule,
  DxListModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AddTakeoffComponent } from './components/add-takeoff/add-takeoff.component';
import { ContentSearchDialogComponent } from './components/content-search-dialog/content-search-dialog.component';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';
import { TakeoffInstructComponent } from './components/takeoff-instruct/takeoff-instruct.component';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { DetachedTicksheetComponent } from './containers/detached/detached-ticksheet.component';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';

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
    DxListModule,
    DxFormModule,
    DxNumberBoxModule,
    NgSelectModule,
    HcuiLegacyLuckinsModule,
    HcuiLegacyContentDataModule,
    SharedContentUnifiedSearchFeatureModule,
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
