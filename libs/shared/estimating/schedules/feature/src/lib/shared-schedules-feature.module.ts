import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import {
  DxAccordionModule,
  DxListModule,
  DxPopupModule,
  DxRangeSliderModule,
  DxScrollViewModule,
  DxSliderModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    DxAccordionModule,
    DxListModule,
    DxPopupModule,
    DxRangeSliderModule,
    DxScrollViewModule,
    DxSliderModule,
    DxTooltipModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLayersFeatureModule,
    SharedLegacyUiModule,
    StyleSelectorComponent,
    SharedUserInterfaceAutoSelectModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceToggleButtonModule,
    TranslocoModule,
    DrawingFullNamePipe,
  ],
  declarations: [],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedSchedulesFeatureModule {}