import { NgModule } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { SliderPanelComponent } from './components/slider-panel/slider-panel.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DxTooltipModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [CommonModule, SharedLegacyUiModule, A11yModule, DxTooltipModule, SharedUserInterfaceMepSpinnerModule],
  declarations: [SliderPanelComponent],
  exports: [SliderPanelComponent],
})
export class SharedUserInterfaceMepSliderPanelModule {}
