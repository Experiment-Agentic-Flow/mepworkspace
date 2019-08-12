import { HttpinterceptService } from '@hcworkspace/persist';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LuckinshttpinterceptService } from './interceptors/luckinshttpintercept.service';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinshttpclientService } from './httpclient/luckinshttpclient.service';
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
      useClass: LuckinshttpinterceptService,
      multi: true
    },
    {
      provide: LuckinshttpclientService,
      useClass: LuckinshttpclientService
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

