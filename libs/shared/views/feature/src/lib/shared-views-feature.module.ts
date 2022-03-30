import { NgModule } from '@angular/core';
import { SharedStylesFeatureModule } from '@hcworkspace/shared/styles/feature';
import { CommonModule } from '@angular/common';
import { ViewsPanelComponent } from './components/views-panel/views-panel.component';

@NgModule({
  imports: [
    CommonModule,
    SharedStylesFeatureModule,
  ],
  declarations: [ViewsPanelComponent],
  exports: [ViewsPanelComponent],
})
export class SharedViewsFeatureModule {}
