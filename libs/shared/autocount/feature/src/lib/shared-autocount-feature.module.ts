import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutocountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepSliderPanelModule, TranslocoModule],
  declarations: [AutocountSidePanelComponent],
  exports: [AutocountSidePanelComponent],
})
export class SharedAutocountFeatureModule {}
