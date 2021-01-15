import { ExportEstimateEffects } from './+state/estimate-export.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [CommonModule,
    EffectsModule.forFeature([ExportEstimateEffects])]
})
export class HcuiEstimateExportDataAccessModule {}
