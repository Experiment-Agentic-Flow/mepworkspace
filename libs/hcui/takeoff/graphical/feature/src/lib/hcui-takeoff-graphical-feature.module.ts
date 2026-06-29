import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SplitWindowButtonComponent } from '@hcworkspace/hcui/takeoff/split-window/feature';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { HcuiTakeoffFavoritesFeatureModule } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HcuiTakeoffHvacFeatureModule } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { HcuiTakeoffEstimateFeatureModule } from '@hcworkspace/takeoff/estimate/feature';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { HcuiTakeoffGraphicalDataAccessModule } from '@hcworkspace/takeoff/graphical/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { featureScopeFactory } from './transloco.scope';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { AutocountDesignationPanelComponent } from './components/autocount-designation-panel/autocount-designation-panel.component';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SplitWindowButtonComponent,
        outlet: 'mep-split-window-drawing',
      },
    ],
    component: GraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    HcuiTakeoffEstimateFeatureModule,
    HcuiTakeoffEstimateUiModule.forRoot(),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedAnnotationsFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
    AngularSplitModule,
    HcuiTakeoffHvacFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    HcuiTakeoffFavoritesFeatureModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiTakeoffEstimateAssembliesFeatureModule,
    HcuiTakeoffGraphicalDataAccessModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule,
    HcuiTakeoffCoreFeatureModule,
    FormsModule,
    WbsSelectComponent,
  ],
  declarations: [GraphicalTakeoffComponent, AutocountDesignationPanelComponent],
  exports: [RouterModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffGraphicalFeatureModule {}
