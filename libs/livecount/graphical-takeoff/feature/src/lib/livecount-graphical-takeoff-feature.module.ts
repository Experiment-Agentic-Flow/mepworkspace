import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { LiveCountGraphicalTakeoffComponent } from './containers/graphical-takeoff/livecount-graphical-takeoff.component';
import { LinkTakeoffComponent } from './containers/link-takeoff/link-takeoff.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';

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
    SharedAnnotationsFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    RouterModule.forChild(graphicalTakeoffRoutes),
    SharedLegacyUiModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule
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
