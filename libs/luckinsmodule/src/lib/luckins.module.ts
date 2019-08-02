import { HttpinterceptService, LicenseFacade } from '@hcworkspace/persist';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpluckinsinterceptService } from './interceptors/httpluckinsintercept.service';
import { LuckinscallsService } from './services/luckinscalls.service';
import { EstimatesFacade } from '@hcworkspace/persist';
import { HttpClientService, HTTP_LUCKINS_INTERCEPTORS } from './handler/httpclientservice';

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
      provide: LuckinscallsService,
      useFactory: (httpClient: HttpClientService, est: EstimatesFacade, licenseFacade: LicenseFacade) => {
        licenseFacade.isUkLicenseFlag$.subscribe(
          response => {
            this.isUKLicense = response;
          },
          err => {
            console.log(err);
          }
        );

        if (this.isUKLicense) {
          return new LuckinscallsService(httpClient, est);
        }
        //else ???
      },
      deps: [HttpClientService, EstimatesFacade, LicenseFacade]
    },
    {
      provide: HttpClientService,
      useClass: HttpClientService
    }
  ]
})
export class LuckinsModule {}

