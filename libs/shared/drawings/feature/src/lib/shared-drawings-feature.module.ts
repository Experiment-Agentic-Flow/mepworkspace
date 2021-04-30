import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
@NgModule({
  imports: [CommonModule, TranslocoModule],
  declarations: [DrawingRotationComponent],
  exports: [
    DrawingRotationComponent
  ]
})
export class SharedDrawingsFeatureModule {}
