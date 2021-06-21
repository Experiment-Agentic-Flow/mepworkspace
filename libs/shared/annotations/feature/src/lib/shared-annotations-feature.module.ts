import { NgModule } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxPopupModule, DxScrollViewModule, DxContextMenuModule  } from 'devextreme-angular';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { CanvasModule } from '@hcworkspace/canvas';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { SharedSettingsFeatureModule } from  '@hcworkspace/shared/settings/feature';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule, 
    CanvasModule,
    SharedDrawingsFeatureModule,
    TranslocoModule, 
    DxPopupModule,
    FeatureToggleModule,
    SharedSettingsFeatureModule,
    DxScrollViewModule,
    DxContextMenuModule,
    NgbTooltipModule
  ],
  declarations: [
    DrawingsCanvasBaseComponent,
    CanvasToolbarComponent,
    DrawingTabComponent,
    CalibrateDrawingPaneComponent
  ],
  exports: [DrawingsCanvasBaseComponent, CanvasToolbarComponent,DrawingTabComponent,CalibrateDrawingPaneComponent]
})
export class SharedAnnotationsFeatureModule { }
