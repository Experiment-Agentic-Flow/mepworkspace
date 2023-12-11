import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiSplitPrimaryDrawingDataAccessModule } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { DxTooltipModule } from 'devextreme-angular';
import { SplitPrimaryDrawingButtonComponent } from './components/split-primary-drawing-button/split-primary-drawing-button.component';
import { featureScopeFactory } from './transloco.scope';
import { SplitPrimaryDrawingComponent } from './containers/split-primary-drawing/split-primary-drawing.component';

export const splitRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SplitPrimaryDrawingButtonComponent,
        outlet: 'mep-split-primary-drawing',
      },
    ],
    component: SplitPrimaryDrawingComponent,
  },
];

@NgModule({
  imports: [

    CommonModule,

    DxTooltipModule,

    HcuiSplitPrimaryDrawingDataAccessModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    RouterModule.forChild(splitRoutes),
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
  ],
  declarations: [SplitPrimaryDrawingButtonComponent, SplitPrimaryDrawingComponent],
  exports: [SplitPrimaryDrawingButtonComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiSplitPrimaryDrawingFeatureModule {}
