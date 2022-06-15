import { NgModule } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { SliderPanelComponent } from './components/slider-panel/slider-panel.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  imports: [CommonModule, SharedLegacyUiModule, A11yModule],
  declarations: [SliderPanelComponent],
  exports: [SliderPanelComponent],
})
export class SharedUserInterfaceMepSliderPanelModule {}
