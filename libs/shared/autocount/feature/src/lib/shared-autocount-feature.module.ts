import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import {
  DxAccordionModule,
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
import { AutoCountToastComponent } from './components/autocount-toast/autocount-toast.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { AutocountResultMatchesComponent } from './components/autocount-result-matches/autocount-result-matches.component';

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
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepToastModule,
    TranslocoModule,
    SharedUiModule,
  ],
  declarations: [
    AutoCountSidePanelComponent,
    AutoCountSearchPopupComponent,
    AutoCountSearchResultComponent,
    AutoCountToastComponent,
    AutocountResultMatchesComponent,
  ],
  exports: [
    AutoCountSidePanelComponent,
    AutoCountSearchPopupComponent,
    AutoCountSearchResultComponent,
    AutoCountToastComponent,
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
