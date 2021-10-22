import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoCountSidePanelComponent } from './components/autocount-side-panel/autocount-side-panel.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoModule } from '@ngneat/transloco';
import { AutocountSearchModalComponent } from './components/autocount-search-modal/autocount-search-modal.component';

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepSliderPanelModule, TranslocoModule],
  declarations: [AutoCountSidePanelComponent, AutocountSearchModalComponent],
  exports: [AutoCountSidePanelComponent, AutocountSearchModalComponent],
})
export class SharedAutocountFeatureModule {}
