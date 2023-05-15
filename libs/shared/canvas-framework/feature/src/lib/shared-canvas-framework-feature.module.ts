import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxColorBoxModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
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
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [PointStyleViewerComponent],
  exports: [PointStyleViewerComponent],
  providers: [
    ToolsService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedCanvasFrameworkFeatureModule {}
