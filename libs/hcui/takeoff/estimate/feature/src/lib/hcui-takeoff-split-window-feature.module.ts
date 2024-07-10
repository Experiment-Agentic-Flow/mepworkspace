import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SplitPrimaryDrawingButtonComponent } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SplitWindowTakeoffComponent } from './containers/split-window-takeoff/split-window-takeoff.component';
import { HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';
import { featureScopeFactory } from './transloco.scope';

export const splitWindowTakeoffRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SplitPrimaryDrawingButtonComponent,
        outlet: 'mep-split-primary-drawing',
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
    SharedUserInterfaceMepSpinnerModule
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
export class HcuiTakeoffSplitWindowFeatureModule { }
