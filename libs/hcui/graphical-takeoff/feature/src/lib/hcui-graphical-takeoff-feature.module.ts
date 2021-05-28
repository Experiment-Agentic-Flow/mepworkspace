import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route } from '@angular/router';
import { CanvasModule } from '@hcworkspace/canvas';
import { HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { FeatureFlagGuard } from '@hcworkspace/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule, DxScrollViewModule, DxContextMenuModule  } from 'devextreme-angular';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { CalibrateDrawingPaneComponent } from './components/calibrate-drawing-pane/calibrate-drawing-pane.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { HcuiEstimateTakeoffFeatureModule } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { GraphicalTakeoffCustomItemsOverviewComponent } from './containers/custom-items-overview/graphical-takeoff-custom-items-overview.component'
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { HcuiTakeoffUiModule } from '@hcworkspace/hcui/takeoff/ui';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';
export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
    canActivate: [FeatureFlagGuard],
    canActivateChild: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_NewTakeoff' }}
  }
];

@NgModule({
  imports: [CommonModule,
    HcuiEstimateTakeoffFeatureModule,
    HcuiEstimateTakeoffUiModule.forRoot(),
    UiCommonModule,
    HcuiDrawingsFeatureModule,
    CanvasModule,
    TranslocoModule,
    NgSelectModule,
    ReactiveFormsModule,
    FormsModule,
    SharedContentSearchFeatureModule,
    SharedContentSearchUiModule,
    HcuiSharedUiModule,
    NgbTooltipModule,
    DxPopupModule,
    DxScrollViewModule,
    UtilsCommonModule,
    DxContextMenuModule,
    HcuiWbsFeatureModule,
    HcuiTakeoffUiModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule
  ],
  declarations: [GraphicalTakeoffComponent, TakeoffBottomPanelComponent, CanvasToolbarComponent, CalibrateDrawingPaneComponent, GraphicalTakeoffCustomItemsOverviewComponent]
})
export class HcuiGraphicalTakeoffFeatureModule {}