import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedFeatureConfig } from './config/shared-feature.config';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [],
  exports: [],
})
export class HcuiSharedFeatureModule {
  static forRoot(config: SharedFeatureConfig): ModuleWithProviders<HcuiSharedFeatureModule> {
    return {
      ngModule: HcuiSharedFeatureModule,
      providers: [{ provide: SharedFeatureConfig, useValue: config }],
    };
  }
}
