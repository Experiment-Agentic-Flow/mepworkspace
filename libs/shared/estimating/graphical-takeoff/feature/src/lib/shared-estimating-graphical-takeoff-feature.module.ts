import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SharedEstimatingGraphicalTakeoffDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    SharedAnnotationsFeatureModule,
    SharedAutocountFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedDrawingsFeatureModule,
    SharedEstimatingGraphicalTakeoffDataAccessModule,
    SharedLegacyUiModule,
    SharedStylesFeatureModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedViewsFeatureModule,
    TranslocoModule,
  ],
  declarations: [MainGraphicalTakeoffComponent],
  exports: [MainGraphicalTakeoffComponent],
})
export class SharedEstimatingGraphicalTakeoffFeatureModule {}
