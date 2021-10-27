import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule, DxScrollViewModule } from 'devextreme-angular';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { HcuiEstimateTakeoffFeatureModule } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { GraphicalTakeoffCustomItemsOverviewComponent } from './containers/custom-items-overview/graphical-takeoff-custom-items-overview.component';
import { HcuiWbsFeatureModule } from '@hcworkspace/hcui/wbs/feature';
import { HcuiTakeoffUiModule } from '@hcworkspace/hcui/takeoff/ui';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/annotations/feature';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: GraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    HcuiEstimateTakeoffFeatureModule,
    HcuiEstimateTakeoffUiModule.forRoot(),
    UiCommonModule,
    HcuiDrawingsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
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
    HcuiWbsFeatureModule,
    HcuiTakeoffUiModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSliderPanelModule,
    RouterModule.forChild(graphicalTakeoffRoutes)
  ],
  declarations: [GraphicalTakeoffComponent, TakeoffBottomPanelComponent, GraphicalTakeoffCustomItemsOverviewComponent],
  exports: [RouterModule]
})
export class HcuiGraphicalTakeoffFeatureModule {}
