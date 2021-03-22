import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasComponent } from './components/canvas/canvas.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { EditObjectComponent } from './components/edit-object/edit-object.component';
import { SelectedObjectBarComponent } from './components/selected-object-bar/selected-object-bar.component';
import { AutoCountComponent } from './components/auto-count/auto-count.component';
import { EditStyleComponent } from './components/edit-object/edit-style/edit-style.component';
import { EditTextComponent } from './components/edit-object/edit-text/edit-text.component';
import { EditTakeoffComponent } from './components/edit-object/edit-takeoff/edit-takeoff.component';
import { HoverPanelComponent } from './components/hover-panel/hover-panel.component';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';
import { SvgObjectsComponent } from './components/svg-objects/svg-objects.component';
import {
  DxDataGridModule,
  DxColorBoxModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxPopupModule,
  DxButtonModule,
  DxDropDownBoxModule,
  DxTreeViewModule,
  DxTooltipModule
} from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { ToolsService } from './services/tools.service';
import { TranslocoModule } from '@ngneat/transloco';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CanvasRenderingComponent } from './components/canvas-rendering/canvas-rendering.component';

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
    TranslocoModule,
    TranslocoLocaleModule.init(),
    EstimateModelsModule
  //  StoreModule.forFeature(fromCanvas.CANVAS_FEATURE_KEY, fromCanvas.canvasReducer)
  //  EffectsModule.forFeature([CanvasEffects])
  ],
  declarations: [
    CanvasComponent,
    CanvasRenderingComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    SelectedObjectBarComponent,
    AutoCountComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    NotificationPanelComponent,
    SvgObjectsComponent
  ],
  exports: [
    CanvasComponent,
    CanvasRenderingComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    SelectedObjectBarComponent,
    AutoCountComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    NotificationPanelComponent,
    SvgObjectsComponent
  ],
  providers:[
    ToolsService
  ]
})
export class CanvasModule {}
