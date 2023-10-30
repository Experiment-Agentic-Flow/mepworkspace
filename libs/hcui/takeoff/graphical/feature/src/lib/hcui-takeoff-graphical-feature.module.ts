import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { DetachPrimaryDrawingButtonComponent } from '@hcworkspace/hcui/split-canvas/feature';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { HcuiTakeoffFavoritesFeatureModule } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HcuiTakeoffHvacFeatureModule } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { HcuiTakeoffLibraryFeatureModule } from '@hcworkspace/hcui/takeoff/library/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { HcuiTakeoffEstimateFeatureModule } from '@hcworkspace/takeoff/estimate/feature';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { HcuiTakeoffGraphicalDataAccessModule } from '@hcworkspace/takeoff/graphical/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { TakeoffBottomPanelComponent } from './components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { GraphicalTakeoffComponent } from './containers/graphical-takeoff/graphical-takeoff.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DetachPrimaryDrawingButtonComponent,
        outlet: 'mep-split-canvas',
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
    TranslocoLocaleModule.forRoot(),
    SharedAnnotationsFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
    AngularSplitModule,
    HcuiTakeoffHvacFeatureModule,
    HcuiTakeoffLibraryFeatureModule,
    HcuiTakeoffAssembliesFeatureModule,
    HcuiTakeoffFavoritesFeatureModule,
    HcuiTakeoffCustomItemsFeatureModule,
    HcuiTakeoffGraphicalDataAccessModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [GraphicalTakeoffComponent, TakeoffBottomPanelComponent],
  exports: [RouterModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class HcuiTakeoffGraphicalFeatureModule {}
