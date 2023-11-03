import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiSplitPrimaryDrawingDataAccessModule } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { DxTooltipModule } from 'devextreme-angular';
import { SplitPrimaryDrawingButtonComponent } from './components/split-primary-drawing-button/split-primary-drawing-button.component';

@NgModule({
  imports: [CommonModule, DxTooltipModule, HcuiSplitPrimaryDrawingDataAccessModule],
  declarations: [SplitPrimaryDrawingButtonComponent],
  exports: [SplitPrimaryDrawingButtonComponent],
})
export class HcuiSplitPrimaryDrawingFeatureModule {}
