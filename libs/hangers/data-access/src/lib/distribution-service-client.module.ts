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
  // In Revit 2022.1 the function XMLHttpRequest.open is overwritten
  // The async parameter is set to undefined and prevents the XMLHttpRequest.open call (which triggers a request) to run asynchronously, 
  // and for synchronized calls it is forbidden to set the response content type => an exception is thrown
  // By overwriting Revit's method and setting the async parameter to true, the issue is solved.
  public static overrideXMLHttpRequest() {
    (function(open) {
      window.XMLHttpRequest.prototype.open = function(method, url) {
          console.log( arguments );
          open.call(this, method, url, true);
      };
    })(XMLHttpRequest.prototype.open);
  }

  public static forRoot(
    urlProvider: Type<URLProvider>
  ): ModuleWithProviders<DistributionServiceClientModule> {
    this.overrideXMLHttpRequest();

    return {
      ngModule: DistributionServiceClientModule,
      providers: [
        { provide: URLProvider, useClass: urlProvider },
      ],
    };
  }
}
