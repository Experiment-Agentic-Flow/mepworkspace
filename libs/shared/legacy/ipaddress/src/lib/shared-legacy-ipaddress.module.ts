import { IpAddressConfigService } from './config/services/ipaddress-config.service';
import { IpAddressConfig } from './config/models/ipaddress-config';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { IpaddressEffects } from './+state/ipaddress.effects';
import * as fromIpaddress from './+state/ipaddress.reducer';
import { WindowToken, windowProvider } from './window';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromIpaddress.IPADDRESS_FEATURE_KEY, fromIpaddress.ipAddressReducer, {
      initialState: fromIpaddress.initialState,
    }),
    EffectsModule.forFeature([IpaddressEffects]),
  ],
})
export class SharedLegacyIpaddressModule {
  public static forRoot(config: IpAddressConfig): ModuleWithProviders<SharedLegacyIpaddressModule> {
    return {
      ngModule: SharedLegacyIpaddressModule,
      providers: [
        {
          provide: IpAddressConfigService,
          useValue: config,
        },
        {
          provide: WindowToken,
          useFactory: windowProvider,
        },
      ],
    };
  }
}
