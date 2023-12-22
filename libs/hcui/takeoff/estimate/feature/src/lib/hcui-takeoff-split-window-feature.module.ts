import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SplitWindowTakeoffComponent } from './containers/split-window-takeoff/split-window-takeoff.component';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { HcuiTakeoffEstimateFeatureModule } from './hcui-takeoff-estimate-feature.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { Route, RouterModule } from '@angular/router';
import { SplitPrimaryDrawingButtonComponent } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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
    TranslocoLocaleModule.forRoot(),
    HcuiTakeoffEstimateUiModule,
    HcuiTakeoffEstimateFeatureModule,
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
