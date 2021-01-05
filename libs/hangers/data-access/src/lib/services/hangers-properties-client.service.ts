/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { URLProvider } from './url.provider';
import { HttpMethod, HttpRequest } from '../models/http-request.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HangersPropertiesClientService {
  constructor(private httpService: HttpService, private configservice: URLProvider) {}

  public getProperties(sessionId: string): Observable<any> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/sessions/' + sessionId + '/properties/model'; //todo use tables microservice
    const request: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: url,
      body: null
    };
    return this.httpService.executeRequest<any>(request);
  }

  // public uploadProperties(sessionId: string, properties: any): Observable<any> {
  //   const baseUrl = this.configservice.getURL();
  //   const url = baseUrl + '/sessions/' + sessionId + '/properties/model'; //todo use tables microservice
  //   const request: HttpRequest = {
  //     httpMethod: HttpMethod.POST,
  //     path: url,
  //     body: properties
  //   };

  //   return this.httpService.executeRequest<any>(request);
  // }
}
