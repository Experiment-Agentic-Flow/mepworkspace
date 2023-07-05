import { EstimateExportService } from './services/estimate-export.service';
import { EstimateExportFacade } from './+state/estimate-export.facade';
import { ExportEstimateEffects } from './+state/estimate-export.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { OldEstimateExportService } from './services/old-estimate-export.service';
import { FinalPricingWorksheet } from './services/excel-worksheets/final-pricing/final-pricing-worksheet';
import { DrawingScalesLoaded } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingsWorksheet } from './services/excel-worksheets/drawings/drawings-worksheet';
import { BomWorksheet } from './services/excel-worksheets/bom/bom-worksheet';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule,
    TranslocoModule,
    EffectsModule.forFeature([ExportEstimateEffects])],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
    EstimateExportFacade,
    EstimateExportService,
    OldEstimateExportService,
    FinalPricingWorksheet,
    DrawingsWorksheet,
    BomWorksheet
  ]
})
export class HcuiEstimateExportDataAccessModule {}
