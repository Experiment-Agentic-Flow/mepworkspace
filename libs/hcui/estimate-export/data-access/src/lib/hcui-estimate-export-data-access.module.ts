import { EstimateExportService } from './services/estimate-export.service';
import { EstimateExportFacade } from './+state/estimate-export.facade';
import { ExportEstimateEffects } from './+state/estimate-export.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { OldEstimateExportService } from './services/old-estimate-export.service';
import { FinalPricingWorksheet } from './services/excel-worksheets/final-pricing/final-pricing-worksheet';


@NgModule({
  imports: [CommonModule,
    EffectsModule.forFeature([ExportEstimateEffects])],
  providers: [
    EstimateExportFacade,
    EstimateExportService,
    OldEstimateExportService,
    FinalPricingWorksheet
  ]
})
export class HcuiEstimateExportDataAccessModule {}
