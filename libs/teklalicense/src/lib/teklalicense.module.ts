import { NgModule, ModuleWithProviders } from '@angular/core';
import { TeklaLicenseConfig } from './config/TeklaLicenseConfig';
import { TeklaLicenseConfigService } from './config/TeklaLicenseConfigService';
import { CommonModule } from '@angular/common';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { LicenseErrorsComponent } from './license-errors/license-errors.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  declarations: [LicenseErrorsComponent],
  imports: [CommonModule, EstimateModelsModule, TranslocoModule, TranslocoLocaleModule.init(),
  ],
  exports: [LicenseErrorsComponent]
})
export class TeklalicenseModule {
  static forRoot(config: TeklaLicenseConfig): ModuleWithProviders {
    return {
      ngModule: TeklalicenseModule,
      providers: [{ provide: TeklaLicenseConfigService, useValue: config }]
    };
  }
}
