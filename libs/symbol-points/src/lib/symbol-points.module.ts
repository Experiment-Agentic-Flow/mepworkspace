import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SymbolPointsComponent } from './containers/symbol-points/symbol-points.component';
import { SharedCanvasFrameworkFeatureModule } from '@hcworkspace/shared/canvas-framework/feature';

@NgModule({
  imports: [CommonModule, SharedCanvasFrameworkFeatureModule],
  declarations: [SymbolPointsComponent],
  exports: [SymbolPointsComponent],
  providers: []
})
export class SymbolPointsModule {}
