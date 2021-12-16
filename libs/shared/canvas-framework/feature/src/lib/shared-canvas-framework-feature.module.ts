import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasComponent } from './components/canvas/canvas.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { EditObjectComponent } from './components/edit-object/edit-object.component';
import { SelectedObjectBarComponent } from './components/selected-object-bar/selected-object-bar.component';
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
  DxTooltipModule,
  DxContextMenuModule
} from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { FormsModule } from '@angular/forms';
import { ToolsService } from './services/tools.service';
import { TranslocoModule } from '@ngneat/transloco';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { PointStyleViewerComponent } from './components/point-style-viewer/point-style-viewer.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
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
    DxContextMenuModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    AngularSvgIconModule,
    EstimateModelsModule,
    NgxResizeObserverModule
  ],
  declarations: [
    CanvasComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    SelectedObjectBarComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    NotificationPanelComponent,
    SvgObjectsComponent,
    PointStyleViewerComponent
  ],
  exports: [
    CanvasComponent,
    ToolbarComponent,
    ContextMenuComponent,
    EditObjectComponent,
    SelectedObjectBarComponent,
    EditStyleComponent,
    EditTextComponent,
    EditTakeoffComponent,
    HoverPanelComponent,
    NotificationPanelComponent,
    SvgObjectsComponent,
    PointStyleViewerComponent
  ],
  providers:[
    ToolsService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader
      },
      multi: true
    }
  ]
})
export class SharedCanvasFrameworkFeatureModule {}
