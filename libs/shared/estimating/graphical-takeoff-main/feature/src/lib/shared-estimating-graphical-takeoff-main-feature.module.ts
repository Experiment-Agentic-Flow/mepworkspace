import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAutoRenameFeatureModule } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { SearchTextPopupComponent } from '@hcworkspace/shared/estimating/text-search/feature';
import {
  AddEndpointComponent,
  SharedEstimatingGraphicalTakeoffFeatureModule,
  TakeoffInProgressComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MeasurementSummaryComponent } from '@hcworkspace/shared/estimating/measurements/feature';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { MainGraphicalTakeoffSnackbarComponent } from './components/main-graphical-takeoff-snackbar/main-graphical-takeoff-snackbar.component';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedLayersFeatureModule,
    SharedAutocountFeatureModule,
    SharedEstimatingSymbolPointsFeatureModule,
    SharedEstimatingDrawingCompareFeatureModule,
    SharedEstimatingAutoRenameFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxPopupModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceDirectivesModule,
    SharedViewsFeatureModule,
    SharedUserInterfaceMepInfographicModule,
    SharedStylesFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    MainGraphicalTakeoffSnackbarComponent,
    MeasurementSummaryComponent,
    AddEndpointComponent,
    TakeoffInProgressComponent,
    SearchTextPopupComponent,
  ],
  declarations: [MainGraphicalTakeoffComponent],
  exports: [MainGraphicalTakeoffComponent],
  providers: [],
})
export class SharedEstimatingGraphicalTakeoffMainFeatureModule {}
