import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';

@NgModule({
  imports: [CommonModule],
  declarations: [DrawingsCanvasBaseComponent],
  exports: [ DrawingsCanvasBaseComponent ]
})
export class SharedAnnotationsFeatureModule {}
