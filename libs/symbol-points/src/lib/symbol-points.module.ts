import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SymbolPointsComponent } from './containers/symbol-points/symbol-points.component';
import { CanvasModule, MEPCanvasProvider } from '@hcworkspace/canvas';

@NgModule({
  imports: [CommonModule, CanvasModule],
  declarations: [SymbolPointsComponent],
  exports: [SymbolPointsComponent],
  providers: [MEPCanvasProvider]
})
export class SymbolPointsModule {}
