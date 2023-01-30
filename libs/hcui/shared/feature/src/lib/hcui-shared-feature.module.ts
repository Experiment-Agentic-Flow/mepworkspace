import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceAndLaborComponent } from './components/price-and-labor/price-and-labor.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { NumericInputModule } from '@ng-dl/numeric-input';
import { SharedFeatureConfig } from './config/shared-feature.config';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NumericInputModule,
  ],
  declarations: [PriceAndLaborComponent],
  exports: [PriceAndLaborComponent],
})
export class HcuiSharedFeatureModule {
  static forRoot(config: SharedFeatureConfig): ModuleWithProviders<HcuiSharedFeatureModule> {
    return {
      ngModule: HcuiSharedFeatureModule,
      providers: [{ provide: SharedFeatureConfig, useValue: config }],
    };
  }
}
