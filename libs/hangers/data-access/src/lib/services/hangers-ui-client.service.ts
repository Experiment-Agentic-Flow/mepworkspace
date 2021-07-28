/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpRequest, HttpMethod } from '../models/http-request.model';
import { Ticket } from '../models/ticket.model';
import { Element } from '../models/element.model';
import { HttpService } from './http.service';
import { HangersUiUrlService } from './hangers-ui-url.service';
import { URLProvider } from './url.provider';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DistributionContext } from '../models/distribution-context.model';

@Injectable({
  providedIn: 'root'
})
export class HangersUiClientService {
  constructor(
    private httpService: HttpService,
   // private uiUrlService: HangersUiUrlService,
    private configservice: URLProvider
  ) {}

  public getDistributionStatus(sessionId: string): Observable<string> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'sessions/' + sessionId + '/status';
    alert("Check distribution status");
    const request: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: url,
      body: null
    };
    return this.httpService.executeRequest<string>(request);
  }

  public startDistribution(
    sessionId: string,
    distributionContext: DistributionContext
  ): Observable<Ticket> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'sessions/' + sessionId + '/calculate';
    alert("Start calculation: " + url);

    const request: HttpRequest = {
      httpMethod: HttpMethod.POST,
      path: url,
      body: { key: distributionContext.key }
    };

    return this.httpService.executeRequest<Ticket>(request);
  }

  public getTicketFromSession(sessionId: string): Observable<Ticket> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'ui/' + sessionId + '/ticket';
    const request: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: url,
      body: null
    };
    return this.httpService.executeRequest<Ticket>(request);
  }
}
