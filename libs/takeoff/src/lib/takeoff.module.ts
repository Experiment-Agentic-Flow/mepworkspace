import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffComponent } from './takeoff.component';
import { CanvasComponent } from './components/canvas/canvas.component';
import { SettingsService } from './services/settings.service';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { EditObjectComponent } from './components/edit-object/edit-object.component';
import { DxDataGridModule, DxColorBoxModule, DxSelectBoxModule, DxTextBoxModule, DxDropDownBoxModule, DxTreeViewModule, DxTooltipModule, DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { SelectedObjectBarComponent } from './components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from './components/auto-count/auto-count.component';
import { FormsModule } from '@angular/forms';
import { EditStyleComponent } from './components/edit-object/edit-style/edit-style.component';
import { EditTextComponent } from './components/edit-object/edit-text/edit-text.component';
import { EditTakeoffComponent } from './components/edit-object/edit-takeoff/edit-takeoff.component';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { FilterTakeoffComponent } from './components/filter-takeoff/filter-takeoff.component';
import { TakeoffConfig } from './config/takeoffConfig';
import { TakeoffService } from './services/takeoff.service';
import { TakeoffConfigService } from './config/takeoff-config.service';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Route } from '@angular/router';
import { AuthguardService } from '@hcworkspace/authenticate';
import { MEPCanvasProvider } from './interfaces/IMEPCanvas';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialState as takeoffInitialState, takeoffReducer } from './+state/takeoff.reducer';
import { TakeoffEffects } from './+state/takeoff.effects';
import { TakeoffFacade } from './+state/takeoff.facade';
import { SvgObjectsComponent } from './components/svg-objects/svg-objects.component';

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
    HttpClientModule,
    TicksheetModule,
    StoreModule.forFeature('takeoff', takeoffReducer, { initialState: takeoffInitialState }),
    EffectsModule.forFeature([TakeoffEffects])
  ],
  declarations: [
    TakeoffComponent,
    CanvasComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    DrawingListComponent,
    SelectedObjectBarComponent,
    AutoCountComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    DrawingScaleComponent,
    FilterTakeoffComponent,
    NotificationPanelComponent,
    SvgObjectsComponent
  ],
  providers: [SettingsService, MEPCanvasProvider, TakeoffFacade]
})
export class TakeoffModule {
  public static forRoot(config: TakeoffConfig): ModuleWithProviders {
    return {
      ngModule: TakeoffModule,
      providers: [
        TakeoffService, {
          provide: TakeoffConfigService,
          useValue: config
        }
      ]
    }
  }
}
