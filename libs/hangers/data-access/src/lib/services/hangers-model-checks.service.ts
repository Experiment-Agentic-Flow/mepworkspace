/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { HttpRequest, HttpMethod } from '../models/http-request.model';
import { IssueDefinition } from '../models/issue-definition.model';
import { Ticket } from '../models/ticket.model';
import { URLProvider } from '../services/url.provider';
import { Observable } from 'rxjs';
import { Issue } from '../models/issue.model';

@Injectable({
  providedIn: 'root'
})
export class HangersModelChecksService {
  constructor(
    private httpService: HttpService,
    private configservice: URLProvider
  ) {}

  public runChecks(
    sessionId: string,
    checkDefinitionKeys: string[]
  ): Observable<Ticket> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'sessions/' + sessionId + '/check';
    const request: HttpRequest = {
      httpMethod: HttpMethod.POST,
      path: url,
      body: { keys: checkDefinitionKeys }
    };

    return this.httpService.executeRequest<Ticket>(request);
  }

  public getCheckIssues(ticketId: string, page: number) {
    const baseUrl = this.configservice.getURL();
    const url =
      baseUrl + '/' + 'modelchecks/' + ticketId + '/issues?Page=' + page;
    const request: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: url,
      body: {}
    };
    return this.httpService.executeRequest<Issue[]>(request); //todo hangers
  }

    public getCheckIssueDefinitions(ticketId: string, page: number) {
      const baseUrl = this.configservice.getURL();
      const url =
        baseUrl + '/' + 'modelchecks/' + ticketId + '/issuedefinitions?Page=' + page;
      const request: HttpRequest = {
        httpMethod: HttpMethod.GET,
        path: url,
        body: {}
      };

      return this.httpService.executeRequest<IssueDefinition>(request);
  }
}
