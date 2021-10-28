import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule, DxRangeSliderModule, DxSliderModule, DxTooltipModule } from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { AutoCountSearchPopupComponent } from './components/autocount-search-popup/autocount-search-popup.component';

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
  declarations: [AutoCountSidePanelComponent, AutoCountSearchPopupComponent],
  exports: [AutoCountSidePanelComponent, AutoCountSearchPopupComponent],
})
export class SharedAutocountFeatureModule {}
