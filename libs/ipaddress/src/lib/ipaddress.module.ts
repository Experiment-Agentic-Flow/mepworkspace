import { IpaddressConfigService } from './config/services/ipaddress-config.service';
import { IpaddressConfig } from './config/models/ipaddress-config';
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
      initialState: fromIpaddress.initialState
    }),
    EffectsModule.forFeature([IpaddressEffects])
  ]
})
export class IpaddressModule {
  public static forRoot(config: IpaddressConfig): ModuleWithProviders {
    return {
      ngModule: IpaddressModule,
      providers: [
        {
          provide: IpaddressConfigService,
          useValue: config
        },
        {
          provide: WindowToken,
          useFactory: windowProvider
        }
      ]
    };
  }
}
