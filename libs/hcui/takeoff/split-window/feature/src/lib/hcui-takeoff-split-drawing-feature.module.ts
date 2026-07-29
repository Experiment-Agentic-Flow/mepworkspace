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
import { SplitWindowButtonComponent } from './components/split-window-button/split-window-button.component';
import { SplitWindowDrawingComponent } from './containers/split-window-drawing/split-window-drawing.component';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedEstimatingGraphicalTakeoffMainFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { HcuiTakeoffOrchestratorDataAccessModule } from '@hcworkspace/takeoff/orchestrator/data-access';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';

export const splitRoutes: Route[] = [
  {
    path: '',
    children: [
      {
        path: '',
        component: SplitWindowButtonComponent,
        outlet: 'mep-split-window-drawing',
      },
    ],
    component: SplitWindowDrawingComponent,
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
    HcuiTakeoffOrchestratorDataAccessModule,
    HcuiTakeoffAssembliesFeatureModule,
    RouterModule.forChild(splitRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedEstimatingGraphicalTakeoffMainFeatureModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
        deps: [HttpClient],
      },
    }),
  ],
  declarations: [SplitWindowButtonComponent, SplitWindowDrawingComponent],
  exports: [SplitWindowButtonComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffSplitDrawingFeatureModule {}
