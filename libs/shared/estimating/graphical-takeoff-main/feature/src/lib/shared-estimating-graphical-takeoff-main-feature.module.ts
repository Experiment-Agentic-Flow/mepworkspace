import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MainGraphicalTakeoffComponent } from './containers/main-graphical-takeoff/main-graphical-takeoff.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { RouterModule } from '@angular/router';
import { SharedAnnotationsFeatureModule } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAutocountFeatureModule } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedEstimatingSymbolPointsFeatureModule } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedEstimatingDrawingCompareFeatureModule } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { SharedEstimatingAutoRenameFeatureModule } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedViewsFeatureModule } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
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
    SharedUserInterfaceMepSnackbarModule,
    SharedStylesFeatureModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
  ],
  declarations: [
    MainGraphicalTakeoffComponent,
  ],
  exports: [MainGraphicalTakeoffComponent],
  providers: [        
  ],
})
export class SharedEstimatingGraphicalTakeoffMainFeatureModule {}