import { Injectable } from '@angular/core';
import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { combineLatest, Observable } from 'rxjs';
import { switchMap, take, map, withLatestFrom } from 'rxjs/operators';
import { EUSettings, CHSettings } from '@hcworkspace/data-models/estimate-models';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService extends HttpClient {
  constructor(
    handler: HttpHandler,
    private ipAddressFacade: IpAddressFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private stateService: StateService
  ) {
    super(handler);
  }

  request(method?: any, url?: any, options?: any): Observable<any> {
    return this.generateLuckinsHeader().pipe(
      switchMap((luckinsHeader: any) => {
        options.headers = new HttpHeaders({
          ...(options.headers || {}),
          ...{ 'Content-Type': 'application/json' },
          ...luckinsHeader
        });
        return super.request(method, url, options);
      })
    );
  }

  generateLuckinsHeader() {
    return combineLatest([this.ipAddressFacade.userIpAddress$, this.appSettingsFacade.companySettings$]).pipe(
      withLatestFrom(this.stateService.selectedEstimate$),
      take(1),
      map(([[currentIp, companySettings], selectedEstimate]) => {
        let customerIdentifier = '';
        if (
          companySettings.region === 'CH' &&
          Object.keys(companySettings.regionSettings).every(key => key === 'DECH' || key === 'FRCH')
        ) {
          const settings = companySettings.regionSettings as CHSettings;
          const estimateLanguage = selectedEstimate.contentLanguage === 'fr-CH' ? 'FRCH' : 'DECH';
          if (settings && !!settings[estimateLanguage].luckinsIdentifier) {
            customerIdentifier = settings[estimateLanguage].luckinsIdentifier;
          }
        } else {
          const settings = companySettings.regionSettings as EUSettings;
          if (settings && settings.luckinsIdentifier && settings.luckinsIdentifier.length > 0) {
            customerIdentifier = settings.luckinsIdentifier;
          }
        }
        return { Luckins: `CustomerIdentifier ${customerIdentifier} ClientIPAddress ${currentIp}` };
      })
    );
  }
}
