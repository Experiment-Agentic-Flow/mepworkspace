import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import {
  DxAccordionModule,
  DxListModule,
  DxPopupModule,
  DxRangeSliderModule,
  DxScrollViewModule,
  DxSliderModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AutoCountSearchPopupComponent } from './components/autocount-search-popup/autocount-search-popup.component';
import { AutoCountSearchResultComponent } from './components/autocount-search-result/autocount-search-result.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { AutocountResultMatchesComponent } from './components/autocount-result-matches/autocount-result-matches.component';
import { AutocountRepeatSearchComponent } from './components/autocount-repeat-search/autocount-repeat-search.component';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    DxPopupModule,
    DxSliderModule,
    DxRangeSliderModule,
    DxTooltipModule,
    DxAccordionModule,
    DxScrollViewModule,
    DxListModule,
    SharedUserInterfaceMepSliderPanelModule,
    TranslocoModule,
    SharedLegacyUiModule,
    SharedStylesFeatureModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceAutoSelectModule
  ],
  declarations: [
    AutoCountSidePanelComponent,
    AutoCountSearchPopupComponent,
    AutoCountSearchResultComponent,
    AutocountResultMatchesComponent,
    AutocountRepeatSearchComponent,
  ],
  exports: [
    AutoCountSidePanelComponent,
    AutoCountSearchPopupComponent,
    AutoCountSearchResultComponent,
    AutocountRepeatSearchComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedAutocountFeatureModule {}
