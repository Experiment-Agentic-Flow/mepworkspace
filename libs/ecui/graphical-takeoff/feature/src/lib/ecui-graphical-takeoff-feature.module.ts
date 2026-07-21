import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EcuiTakeoffCalculatorComponent } from './components/ecui-takeoff-calculator/ecui-takeoff-calculator.component';
import { TakeoffCalculatorNewGraphicalviewComponent } from './components/takeoff-calculator-new-graphicalview/takeoff-calculator-new-graphicalview.component';
import { EcuiGraphicalTakeoffComponent } from './containers/graphical-takeoff/ecui-graphical-takeoff.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: EcuiGraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedAnnotationsFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    SharedLayersFeatureModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceToggleButtonModule,
    EcuiSharedTakeoffCalculatorFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    UiCommonModule,
    TwineSharedComponentsModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule,
    TakeoffCalculatorNewGraphicalviewComponent,
  ],
  declarations: [EcuiGraphicalTakeoffComponent, EcuiTakeoffCalculatorComponent],
  exports: [RouterModule],
})
export class EcuiGraphicalTakeoffFeatureModule {}
