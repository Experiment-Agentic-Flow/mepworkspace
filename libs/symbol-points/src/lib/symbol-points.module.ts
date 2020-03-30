import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SymbolPointsComponent } from './containers/symbol-points/symbol-points.component';
import { CanvasModule } from '@hcworkspace/canvas';
import { MEPCanvasProvider } from '@hcworkspace/data-models/estimate-models';

@NgModule({
  imports: [CommonModule, CanvasModule],
  declarations: [SymbolPointsComponent],
  exports: [SymbolPointsComponent],
  providers: [MEPCanvasProvider]
})
export class SymbolPointsModule {}
