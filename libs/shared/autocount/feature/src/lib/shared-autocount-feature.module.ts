import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutocountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule } from '@ngneat/transloco';
import { AutocountSearchModalComponent } from './components/autocount-search-modal/autocount-search-modal.component';
import { DxPopupModule, DxRangeSliderModule, DxSliderModule, DxTooltipModule } from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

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
    SharedUserInterfaceMepSliderPanelModule,
    TranslocoModule,
  ],
  declarations: [AutocountSidePanelComponent, AutocountSearchModalComponent],
  exports: [AutocountSidePanelComponent, AutocountSearchModalComponent],
})
export class SharedAutocountFeatureModule {}
