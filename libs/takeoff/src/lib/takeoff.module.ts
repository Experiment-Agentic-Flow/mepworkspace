import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './containers/hctakeoff/takeoff.component';
import { CanvasComponent } from './components/canvas/canvas.component';
import { SettingsService } from './services/settings.service';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { EditObjectComponent } from './components/edit-object/edit-object.component';
import { DxDataGridModule, DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxTreeViewModule, DxTooltipModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { SelectedObjectBarComponent } from './components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from './components/auto-count/auto-count.component';
import { FormsModule } from '@angular/forms';
import { EditStyleComponent } from './components/edit-object/edit-style/edit-style.component';
import { EditTextComponent } from './components/edit-object/edit-text/edit-text.component';
import { EditTakeoffComponent } from './components/edit-object/edit-takeoff/edit-takeoff.component';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { FilterTakeoffComponent } from './components/filter-takeoff/filter-takeoff.component';
import { HttpClientModule } from '@angular/common/http';
import { AuthguardService } from '@hcworkspace/authenticate';
import { MEPCanvasProvider } from './interfaces/IMEPCanvas';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { SvgObjectsComponent } from './components/svg-objects/svg-objects.component';
import { takeoffReducer, TakeoffEffects, initialTakeoffState } from '@hcworkspace/persist';
import { DrawingsModule } from '@hcworkspace/drawings';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

export const takeoffRoutes: Route[] = [
  {path: '', component: TakeoffComponent, canActivate: [AuthguardService]}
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
    DrawingsModule
  ],
  declarations: [
    TakeoffComponent,
    CanvasComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    SelectedObjectBarComponent,
    AutoCountComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    FilterTakeoffComponent,
    NotificationPanelComponent,
    SvgObjectsComponent
  ],
  providers: [SettingsService, MEPCanvasProvider]
})
export class TakeoffModule {}

