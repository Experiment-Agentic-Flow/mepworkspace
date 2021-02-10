import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';
import { SettingsService } from '@hcworkspace/hcui/takeoff/data-access';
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
import { CanvasModule } from '@hcworkspace/canvas';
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

import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { ContentDataModule } from '@hcworkspace/content-data';
import { MEPCanvasProvider } from '@hcworkspace/data-models/estimate-models';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedContentProvidersLuckinsFeatureModule } from '@hcworkspace/shared/content-providers/luckins/feature';
import { SharedContentProvidersBuildingDataFeatureModule } from '@hcworkspace/shared/content-providers/building-data/feature';
import { SharedContentProvidersTopazFeatureModule } from '@hcworkspace/shared/content-providers/topaz/feature';
import { HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedContentProvidersAssembliesFeatureModule } from '@hcworkspace/shared/content-providers/assemblies/feature';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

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
    UtilsCommonModule,
    HcuiDrawingsFeatureModule,
    CanvasModule,
    DxListModule,
    DxFormModule,
    DxNumberBoxModule,
    NgSelectModule,
    LuckinsModule,
    ContentDataModule,
    SharedContentSearchFeatureModule,
    TranslocoModule,
    FeatureToggleModule,
    TranslocoLocaleModule.init(),
    SharedContentProvidersBuildingDataFeatureModule,
    SharedContentProvidersLuckinsFeatureModule,
    SharedContentProvidersTopazFeatureModule,
    SharedContentProvidersAssembliesFeatureModule,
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
  providers: [SettingsService, MEPCanvasProvider],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent],
})
export class TakeoffModule {}
