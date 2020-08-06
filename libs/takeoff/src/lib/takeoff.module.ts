import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';
import { SettingsService } from './services/settings.service';
import { DxDataGridModule, DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxTreeViewModule, DxTooltipModule, DxPopupModule, DxButtonModule, DxListModule, DxFormModule, DxNumberBoxModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DrawingsModule } from '@hcworkspace/drawings';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { CanvasModule } from '@hcworkspace/canvas';
import { DetachedTicksheetComponent } from './containers/detached/detached-ticksheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { NgSelectModule } from '@ng-select/ng-select';
import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { ContentDataModule } from '@hcworkspace/content-data';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from './components/ticksheet-totals/ticksheet-totals.component';
import { JobItemComponent } from './components/job-item/job-item.component';
import { NewSizeComponent } from './components/new-size/new-size.component';
import { TakeoffInstructComponent } from './components/takeoff-instruct/takeoff-instruct.component';
import { AddTakeoffComponent } from './components/add-takeoff/add-takeoff.component';
import { initialTakeoffState, MEPCanvasProvider } from '@hcworkspace/data-models/estimate-models';
import { takeoffReducer } from './+state/takeoff.reducer';
import { TakeoffEffects } from './+state/takeoff.effects';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedContentProvidersMockContentFeatureModule } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { SharedContentProvidersLuckinsFeatureModule } from '@hcworkspace/shared/content-providers/luckins/feature';
import { ContentSearchDialogComponent } from './components/content-search-dialog/content-search-dialog.component';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TakeoffToolbarComponent } from 'libs/hcui/estimate-takeoff/ui/src/lib/componets/takeoff-toolbar/takeoff-toolbar.component';

export const takeoffRoutes: Route[] = [
  { path: '', component: TakeoffComponent, canActivate: [MepAuthGuard] }
];

export const ticksheetRoutes: Route[] = [
  { path: '', component: DetachedTicksheetComponent, canActivate: [MepAuthGuard] }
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
    StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
    EffectsModule.forFeature([TakeoffEffects]),
    DrawingsModule,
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
    SharedContentProvidersMockContentFeatureModule,
    SharedContentProvidersLuckinsFeatureModule,
    HcuiEstimateTakeoffUiModule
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
    AddTakeoffComponent
  ],
  providers: [SettingsService, MEPCanvasProvider],
  exports: [TakeoffTicksheetComponent, TicksheetTotalsComponent]
})
export class TakeoffModule { }
