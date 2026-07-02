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
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { AutoCountEditableCategoryComponent } from './components/autocount-editable-category/autocount-editable-category.component';
import { AutoCountEditableNameComponent } from './components/autocount-editable-name/autocount-editable-name.component';
import { AutocountRepeatSearchComponent } from './components/autocount-repeat-search/autocount-repeat-search.component';
import { AutocountResultMatchesComponent } from './components/autocount-result-matches/autocount-result-matches.component';
import { AutoCountReviewInGridComponent } from './components/autocount-review-in-grid/autocount-review-in-grid.component';
import { AutocountReviewPanelComponent } from './components/autocount-review-panel/autocount-review-panel.component';
import { AutocountWorkspaceSelectionComponent } from './components/autocount-workspace-selection/autocount-workspace-selection.component';
import { AutocountReviewOnDrawingComponent } from './components/autocount-review-on-drawing/autocount-review-on-drawing.component';
import { AutoCountSearchPopupComponent } from './components/autocount-search-popup/autocount-search-popup.component';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { ViewToggleComponent } from '../../../../../user-interface/segmented-toggle-button/src/lib/components/view-toggle/segmented-toggle-buttoncomponent';
import { AutoCountContainerComponent } from './containers/autocount-container.component';
import { featureScopeFactory } from './transloco.scope';
import { DxSwitchModule } from 'devextreme-angular';

@NgModule({
  imports: [
    AutocountWorkspaceSelectionComponent,
    CommonModule,
    DxAccordionModule,
    DxListModule,
    DxPopupModule,
    DxRangeSliderModule,
    DxScrollViewModule,
    DxSliderModule,
    DxTooltipModule,
    DxSwitchModule,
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
    AutoCountEditableCategoryComponent,
    AutoCountEditableNameComponent,
    DrawingFullNamePipe,
    ViewToggleComponent,
    WbsSelectComponent,
  ],
  declarations: [
    AutoCountContainerComponent,
    AutocountRepeatSearchComponent,
    AutocountResultMatchesComponent,
    AutoCountReviewInGridComponent,
    AutocountReviewPanelComponent,
    AutocountReviewOnDrawingComponent,
    AutoCountSearchPopupComponent,
    AutoCountSidePanelComponent,
  ],
  exports: [AutoCountContainerComponent, ViewToggleComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedAutocountFeatureModule {}
