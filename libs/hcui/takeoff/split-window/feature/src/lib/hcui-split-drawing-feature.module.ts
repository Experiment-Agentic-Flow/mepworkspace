import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { CommonModule } from '@angular/common';
import { DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { HcuiTakeoffSplitWindowDataAccessModule } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SplitPrimaryDrawingButtonComponent } from './components/split-primary-drawing-button/split-primary-drawing-button.component';
import { SplitPrimaryDrawingComponent } from './containers/split-primary-drawing/split-primary-drawing.component';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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
    HcuiTakeoffSplitWindowDataAccessModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
    RouterModule.forChild(splitRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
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
export class HcuiSplitDrawingFeatureModule {}             
