import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { HcuiSplitPrimaryDrawingDataAccessModule } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { DxTooltipModule } from 'devextreme-angular';
import { SplitPrimaryDrawingButtonComponent } from './components/split-primary-drawing-button/split-primary-drawing-button.component';
import { SplitPrimaryDrawingComponent } from './containers/split-primary-drawing/split-primary-drawing.component';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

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
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
    RouterModule.forChild(splitRoutes),
  ],
  declarations: [SplitPrimaryDrawingButtonComponent, SplitPrimaryDrawingComponent],
  exports: [SplitPrimaryDrawingButtonComponent],
})
export class HcuiSplitPrimaryDrawingFeatureModule {}
