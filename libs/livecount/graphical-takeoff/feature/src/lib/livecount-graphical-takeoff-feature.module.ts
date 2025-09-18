import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { LiveCountGraphicalTakeoffComponent } from './containers/graphical-takeoff/livecount-graphical-takeoff.component';
import { LinkTakeoffComponent } from './containers/link-takeoff/link-takeoff.component';
import { featureScopeFactory } from './transloco.scope';

export const graphicalTakeoffRoutes: Route[] = [
  {
    path: '',
    component: LiveCountGraphicalTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule,
    SharedUserInterfaceMepSnackbarModule,
  ],
  declarations: [LiveCountGraphicalTakeoffComponent, LinkTakeoffComponent],
  exports: [RouterModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountGraphicalTakeoffFeatureModule {}
