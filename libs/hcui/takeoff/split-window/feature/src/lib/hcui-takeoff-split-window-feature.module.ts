import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SplitWindowTakeoffComponent } from './containers/split-window-takeoff/split-window-takeoff.component';
import { HcuiTakeoffEstimateFeatureModule } from '@hcworkspace/takeoff/estimate/feature';
import { featureScopeFactory } from './transloco.scope';
import { SplitWindowButtonComponent } from './components/split-window-button/split-window-button.component';

export const splitWindowTakeoffRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SplitWindowButtonComponent,
        outlet: 'mep-split-window-drawing',
      },
    ],
    component: SplitWindowTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(splitWindowTakeoffRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    HcuiTakeoffEstimateUiModule,
    HcuiTakeoffEstimateFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [SplitWindowTakeoffComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffSplitWindowFeatureModule {}
