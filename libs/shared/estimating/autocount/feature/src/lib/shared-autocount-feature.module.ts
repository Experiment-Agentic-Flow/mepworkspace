import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedLayersFeatureModule } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { NgSelectModule } from '@ng-select/ng-select';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  DxAccordionModule,
  DxListModule,
  DxPopupModule,
  DxRangeSliderModule,
  DxScrollViewModule,
  DxSliderModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { AiSymbolRequestComponent } from './components/ai-symbol-request/ai-symbol-request.component';
import { AutocountDrawComponent } from './components/autocount-draw/autocount-draw.component';
import { AutoCountEditableNameComponent } from './components/autocount-editable-name/autocount-editable-name.component';
import { AutocountRepeatSearchComponent } from './components/autocount-repeat-search/autocount-repeat-search.component';
import { AutocountResultMatchesComponent } from './components/autocount-result-matches/autocount-result-matches.component';
import { AutoCountReviewInGridComponent } from './components/autocount-review-in-grid/autocount-review-in-grid.component';
import { AutocountReviewOnDrawingBottomPanelComponent } from './components/autocount-review-on-drawing-bottom-panel/autocount-review-on-drawing-bottom-panel.component';
import { AutoCountSearchPopupComponent } from './components/autocount-search-popup/autocount-search-popup.component';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { AutoCountContainerComponent } from './containers/autocount-container.component';
import { featureScopeFactory } from './transloco.scope';
import { DrawingFullNamePipe } from '@hcworkspace/shared/estimating/drawings/ui';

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
    HcuiSharedLegacyUiModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedLayersFeatureModule,
    SharedLegacyUiModule,
    SharedStylesFeatureModule,
    SharedUserInterfaceAutoSelectModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepSnackbarModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceToggleButtonModule,
    TranslocoModule,
    AiSymbolRequestComponent,
    AutoCountEditableNameComponent,
    DrawingFullNamePipe
  ],
  declarations: [
    AutoCountContainerComponent,
    AutocountDrawComponent,
    AutocountRepeatSearchComponent,
    AutocountResultMatchesComponent,
    AutoCountReviewInGridComponent,
    AutocountReviewOnDrawingBottomPanelComponent,
    AutoCountSearchPopupComponent,
    AutoCountSidePanelComponent,
  ],
  exports: [AutoCountContainerComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedAutocountFeatureModule {}
