import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProtectivedeviceEffects } from './+state/protectivedevice.effects';
import { ProtectivedeviceFacade } from './+state/protectivedevice.facade';
import * as fromProtectivedevice from './+state/protectivedevice.reducer';
import { ProtectivedeviceDataAccessConfig } from './config/protectivedevice.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromProtectivedevice.PROTECTIVEDEVICE_FEATURE_KEY,
      fromProtectivedevice.protectivedeviceReducer
    ),
    EffectsModule.forFeature([ProtectivedeviceEffects]),
    BrowserModule,
    HttpClientModule
  ],
  providers: [ProtectivedeviceFacade],
})
export class ElectricaldomainProtectivedeviceDataAccessModule {
    static forRoot(config: ProtectivedeviceDataAccessConfig): ModuleWithProviders<ElectricaldomainProtectivedeviceDataAccessModule> {
      return {
        ngModule: ElectricaldomainProtectivedeviceDataAccessModule,
        providers: [{ provide: ProtectivedeviceDataAccessConfig, useValue: config }]
      };
    }
}
