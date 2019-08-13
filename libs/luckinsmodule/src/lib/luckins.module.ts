import { HttpinterceptService } from '@hcworkspace/persist';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LuckinsHttpInterceptService } from './interceptors/luckins-http-intercept.service';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from './httpclient/luckins-http-client.service';
import { LuckinsConfig } from './config/luckins.config';

@NgModule({
  imports: [CommonModule],
  providers: [
    {
      provide: HTTP_LUCKINS_INTERCEPTORS,
      useClass: HttpinterceptService,
      multi: true
    },
    {
      provide: HTTP_LUCKINS_INTERCEPTORS,
      useClass: LuckinsHttpInterceptService,
      multi: true
    },
    {
      provide: LuckinsHttpClientService,
      useClass: LuckinsHttpClientService
    }
  ]
})
export class LuckinsModule {
  static forRoot(config: LuckinsConfig): ModuleWithProviders {
    return {
      ngModule: LuckinsModule,
      providers: [{ provide: LuckinsConfig, useValue: config }]
    };
  }
}

