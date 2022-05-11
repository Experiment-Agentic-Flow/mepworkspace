import { NgModule, ModuleWithProviders } from '@angular/core';
import { LicenseConfig } from './config/LicenseConfig';
import { LicenseConfigService } from './config/LicenseConfigService';
import { CommonModule } from '@angular/common';
import { LicenseErrorsComponent } from './license-errors/license-errors.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  declarations: [LicenseErrorsComponent],
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.init(),
  ],
  exports: [LicenseErrorsComponent]
})
export class LicenseModule {
  static forRoot(config: LicenseConfig): ModuleWithProviders<LicenseModule> {
    return {
      ngModule: LicenseModule,
      providers: [{ provide: LicenseConfigService, useValue: config }]
    };
  }
}
