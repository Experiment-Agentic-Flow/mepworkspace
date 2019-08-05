import { HttpinterceptService, LicenseFacade } from '@hcworkspace/persist';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpluckinsinterceptService } from './interceptors/httpluckinsintercept.service';
import { LuckinsHttpClientService, HTTP_LUCKINS_INTERCEPTORS } from './handler/luckinshttpclientservice';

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
      useClass: HttpluckinsinterceptService,
      multi: true
    },
    {
      provide: LuckinsHttpClientService,
      useClass: LuckinsHttpClientService
    }
  ]
})
export class LuckinsModule {}

