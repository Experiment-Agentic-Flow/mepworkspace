import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';
import { SettingsService } from './services/settings.service';
import { DxDataGridModule, DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxTreeViewModule, DxTooltipModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MEPCanvasProvider } from '../../../canvas/src/lib/interfaces/IMEPCanvas';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { takeoffReducer, TakeoffEffects } from '@hcworkspace/persist';
import { DrawingsModule } from '@hcworkspace/drawings';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { CanvasModule } from '@hcworkspace/canvas';
import { DetachedTicksheetComponent } from './containers/detached/detached-ticksheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { initialTakeoffState } from '@hcworkspace/data-models/estimate-models';

export const takeoffRoutes: Route[] = [
  {path: '', component: TakeoffComponent, canActivate: [MepAuthGuard]}
  //{path: 'detached-ticksheet', component: DetachedTicksheetComponent, canActivate: [MepAuthGuard]}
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
    TicksheetModule,
    UtilsCommonModule,
    StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
    EffectsModule.forFeature([TakeoffEffects]),
    DrawingsModule,
    CanvasModule,
    TranslocoModule,
    FeatureToggleModule
  ],
  declarations: [
    TakeoffComponent,
    DetachedTicksheetComponent
    // CanvasComponent,
    // ToolbarComponent,
    // ContextMenuComponent,
    // EditObjectComponent,
    // SelectedObjectBarComponent,
    // AutoCountComponent,
    // EditStyleComponent,
    // EditTextComponent,
    // EditTakeoffComponent,
    // HoverPanelComponent,
    // FilterTakeoffComponent,
    // NotificationPanelComponent,
    // SvgObjectsComponent
  ],
  providers: [SettingsService, MEPCanvasProvider]
})
export class TakeoffModule {}

