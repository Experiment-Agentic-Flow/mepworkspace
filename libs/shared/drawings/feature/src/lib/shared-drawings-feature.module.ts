import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { DxLoadIndicatorModule, DxTemplateModule, DxPopupModule, DxScrollViewModule, DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, } from 'devextreme-angular';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { FormsModule } from '@angular/forms';
  
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule, 
    DxTextBoxModule,
    DxTooltipModule
  ],
  declarations: [DrawingScaleComponent,DrawingRotationComponent],
  exports:[DrawingScaleComponent,DrawingRotationComponent]

})
export class SharedDrawingsFeatureModule {}
