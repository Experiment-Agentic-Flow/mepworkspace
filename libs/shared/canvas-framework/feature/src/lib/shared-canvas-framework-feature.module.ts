import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxColorBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule
} from 'devextreme-angular';
import { NgxResizeObserverModule } from 'ngx-resize-observer';
import { CanvasComponent } from './components/canvas/canvas.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { PointStyleViewerComponent } from './components/point-style-viewer/point-style-viewer.component';
import { ToolsService } from './services/tools.service';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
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
    TranslocoLocaleModule.forRoot(),
    NgxResizeObserverModule
  ],
  declarations: [
    CanvasComponent,
    ContextMenuComponent,
    PointStyleViewerComponent
  ],
  exports: [
    CanvasComponent,
    ContextMenuComponent,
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
