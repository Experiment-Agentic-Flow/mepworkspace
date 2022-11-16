import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EcuiGraphicalTakeoffComponent } from './containers/graphical-takeoff/ecui-graphical-takeoff.component';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { EcuiAnnotationPropertiesComponent } from './components/ecui-annotation-properties/ecui-annotation-properties.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: EcuiGraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [CommonModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedAnnotationsFeatureModule,
    SharedLayersFeatureModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepSliderPanelModule,
    EcuiSharedTakeoffCalculatorFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    UiCommonModule,
    TwineSharedComponentsModule
  ],
  declarations: [EcuiGraphicalTakeoffComponent, EcuiAnnotationPropertiesComponent],
  exports: [RouterModule],
})
export class EcuiGraphicalTakeoffFeatureModule {}
