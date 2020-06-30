import { Injectable } from '@angular/core';
import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { combineLatest, Observable } from 'rxjs';
import { switchMap, take, filter, map } from 'rxjs/operators';
import { UKSettings } from '@hcworkspace/data-models/estimate-models';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService extends HttpClient {

  constructor(
    handler: HttpHandler,
    private ipAddressFacade: IpAddressFacade,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {
    super(handler);
  }

  request(method?: any, url?: any, options?: any): Observable<any> {
    return this.generateLuckinsHeader().pipe(
      switchMap((luckinsHeader: any) => {
        options.headers = new HttpHeaders({ ...(options.headers || {}), ...{ 'Content-Type': 'application/json' }, ...luckinsHeader });
        return super.request(method, url, options);
       })
    );
  }

  generateLuckinsHeader() {
    return combineLatest([this.ipAddressFacade.userIpAddress$, this.appSettingsFacade.companySettings$]).pipe(
      take(1),
      map(([currentIp, companySettings]) => {
        let customerIdentifier = '';
        const settings = companySettings.regionSettings as UKSettings;
        if (settings && settings.luckinsIdentifier && settings.luckinsIdentifier.length > 0) {
          customerIdentifier = settings.luckinsIdentifier;
        }
        return { Luckins: `CustomerIdentifier ${customerIdentifier} ClientIPAddress ${currentIp}` };
      })
    );
  }
}
