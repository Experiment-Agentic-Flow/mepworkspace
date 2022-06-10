import { Injectable } from '@angular/core';
import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { Observable, of, combineLatest } from 'rxjs';
import { switchMap, take, map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { IpAddressFacade } from '@hcworkspace/shared/legacy/ipaddress';

@Injectable({
  providedIn: 'root'
})
export class LuckinsHttpClientService extends HttpClient {
  constructor(
    handler: HttpHandler,    
    private stateService: StateService,
    private ipAddressFacade: IpAddressFacade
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

  generateLuckinsHeader(): Observable<any> {
    return combineLatest([this.stateService.customerIdentifier$, this.ipAddressFacade.userIpAddress$]).pipe(
      take(1),
      map(([customerIdentifier, currentIp]) => {
        return { Luckins: `${customerIdentifier} ClientIPAddress ${currentIp}` };
      })     
    );
  }

}
