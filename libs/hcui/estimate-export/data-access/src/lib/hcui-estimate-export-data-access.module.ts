import { EstimateExportService } from './services/estimate-export.service';
import { EstimateExportFacade } from './+state/estimate-export.facade';
import { ExportEstimateEffects } from './+state/estimate-export.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { FinalPricingWorksheet } from './services/excel-worksheets/final-pricing/final-pricing-worksheet';
import { DrawingsWorksheet } from './services/excel-worksheets/drawings/drawings-worksheet';
import { BomWorksheet } from './services/excel-worksheets/bom/bom-worksheet';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { HcuiEstimateExportApi } from '@hcworkspace/hcui/estimate-export/api';
import { HcuiEstimateExportApiService } from './api-services/hcui-estimate-export-api.service';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    EffectsModule.forFeature([ExportEstimateEffects]),
    HcuiCloseoutDataAccessModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: HcuiEstimateExportApi, useClass: HcuiEstimateExportApiService },
    EstimateExportFacade,
    EstimateExportService,
    FinalPricingWorksheet,
    DrawingsWorksheet,
    BomWorksheet,
  ],
})
export class HcuiEstimateExportDataAccessModule {}
