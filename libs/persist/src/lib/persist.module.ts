import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersistConfig } from './config/models/PersistConfig';
import { PersistConfigService } from './config/services/persist-config.service';
import { EstimatesFacade } from './+state/estimates/estimates/estimates.facade';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from './+state/license/license.facade';
import { ContentDataServiceBase } from './ticksheet/services/factory/contentDataServiceBase';
import { LuckinsSearch } from './ticksheet/services/luckinsSearch.service';
import { HttpClient } from '@angular/common/http';
import { TicksheetService } from './ticksheet/services/ticksheet.service';
import { take } from 'rxjs/operators';

@NgModule({
  imports: [
    CommonModule,

  ]
})
export class PersistModule {
    public static forRoot(config: PersistConfig): ModuleWithProviders {
      return {
        ngModule: PersistModule,
        providers: [
          {
            provide: PersistConfigService,
            useValue: config
          },
          {
            provide: ContentDataServiceBase,
            useFactory:(
              httpClient: HttpClient,
              estimatesFacade: EstimatesFacade,
              logsFacade: LogsFacade,
              licenceFacade: LicenseFacade
            ) => this.GetContentServiceProvider(config, httpClient, estimatesFacade, logsFacade, licenceFacade),
            deps: [HttpClient, EstimatesFacade, LogsFacade, LicenseFacade]
           }
        ]
      };
    }

    static GetContentServiceProvider(
      config: PersistConfig,
      httpClient: HttpClient,
      estimatesFacade: EstimatesFacade,
      logsFacade: LogsFacade,
      licenceFacade: LicenseFacade
    ){
      let isUkLicence = false;
      let factory: ContentDataServiceBase;

      licenceFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(response => {
        isUkLicence = response;
      },
      err =>{
        console.log(err);
      });

      if(isUkLicence) {
        factory = new LuckinsSearch(config, httpClient, estimatesFacade, logsFacade);
      } else {
        factory = new TicksheetService(config, httpClient, estimatesFacade, logsFacade);
      }
      return factory;
    }

}
