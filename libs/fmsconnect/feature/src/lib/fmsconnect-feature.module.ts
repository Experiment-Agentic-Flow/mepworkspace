import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FmsComponent } from './components/fms-component.component';
import { FmsEnvironmentsConfig } from './config/fms-environments.config';

@NgModule({
  imports: [
    CommonModule,
  ],
  declarations: [FmsComponent],
  exports: [FmsComponent]
})
export class FmsconnectFeatureModule {
  static forRoot(config: FmsEnvironmentsConfig): ModuleWithProviders<FmsconnectFeatureModule> {
    return ({
      ngModule: FmsconnectFeatureModule,
      providers: [{ provide: FmsEnvironmentsConfig, useValue: config }],
    });
  }
}
