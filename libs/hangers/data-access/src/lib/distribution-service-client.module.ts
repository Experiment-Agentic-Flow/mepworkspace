/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule, ModuleWithProviders, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpInterceptorService } from './services/http-interceptor.service';
import { URLProvider } from './services/url.provider';

@NgModule({
  imports: [CommonModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptorService,
      multi: true,
    },
  ],
})
export class DistributionServiceClientModule {

  public static forRoot(
    urlProvider: Type<URLProvider>
  ): ModuleWithProviders<DistributionServiceClientModule> {

    return {
      ngModule: DistributionServiceClientModule,
      providers: [
        { provide: URLProvider, useClass: urlProvider },
      ],
    };
  }
}
