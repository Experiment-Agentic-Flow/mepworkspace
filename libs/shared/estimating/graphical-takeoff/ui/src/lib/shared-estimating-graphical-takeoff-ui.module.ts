import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DxTooltipModule } from 'devextreme-angular';
import { DetachPrimaryDrawingButtonComponent } from './components/detach-primary-drawing-button/detach-primary-drawing-button.component';

@NgModule({
  imports: [CommonModule, DxTooltipModule],
  declarations: [DetachPrimaryDrawingButtonComponent],
  exports: [DetachPrimaryDrawingButtonComponent],
})
export class SharedEstimatingGraphicalTakeoffUiModule {}
