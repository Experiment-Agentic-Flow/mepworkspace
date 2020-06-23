import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from './httpclient/luckins-http-client.service';
import { LuckinsHttpInterceptService } from './interceptors/luckins-http-intercept.service';

@NgModule({
  imports: [CommonModule],
  providers:[
    {
      provide: HTTP_LUCKINS_INTERCEPTORS,
      useClass: LuckinsHttpInterceptService,
      multi: true
    },
  ]
})
export class SharedContentProvidersLuckinsDataAccessModule {}
