import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiLegacyContentDataModule } from '@hcworkspace/hcui/legacy/content-data';
import { HcuiLegacyLuckinsModule } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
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
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';

export const takeoffRoutes: Route[] = [{ path: '', component: TakeoffComponent, canActivate: [MepAuthenticateGuard] }];

export const ticksheetRoutes: Route[] = [
  { path: '', component: TakeoffComponent, canActivate: [MepAuthenticateGuard] },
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
    SharedContentSearchFeatureModule,
    TranslocoModule,
    FeatureToggleModule,
    TranslocoLocaleModule.forRoot(),
    HcuiContentProvidersFeatureModule,
    SharedDrawingsFeatureModule,
    SharedLegacyUiModule
  ],
  declarations: [
    TakeoffComponent,
    AddTakeoffComponent,
  ],
})
export class HcuiLegacyTakeoffFeatureModule {}
