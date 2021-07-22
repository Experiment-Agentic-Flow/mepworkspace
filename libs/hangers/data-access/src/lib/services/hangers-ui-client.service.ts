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

  // public getUIElements(sessionId: string, ids: number[], offset: number, limit: number): Observable<Element[]> {
  //   const baseUrl = this.configservice.getURL();
  //   const url = baseUrl + '/' + this.uiUrlService.createElementsUrl(sessionId, offset, limit);
  //   const request: HttpRequest = {
  //     httpMethod: HttpMethod.GET,
  //     path: url,
  //     body: ids
  //   };
  //   return this.httpService.executeRequest<any[]>(request).pipe(map(res => this.createElements(res)));
  // }

  // public getUIElement(sessionId: string, elementId: number): Observable<Element> {
  //   const baseUrl = this.configservice.getURL();
  //   const url = baseUrl + '/' + this.uiUrlService.createElementUrl(sessionId, elementId);
  //   const request: HttpRequest = {
  //     httpMethod: HttpMethod.GET,
  //     path: url,
  //     body: null
  //   };

  //   return this.httpService.executeRequest<any[]>(request).pipe(map(res => this.createElement(res)));
  // }


  public getDistributionStatus(sessionId: string): Observable<string> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'sessions/' + sessionId + '/status';
    const request: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: url,
      body: null
    };
    return this.httpService.executeRequest<string>(request);
  }

  public startCalculation(
    sessionId: string,
    distributionContext: DistributionContext
  ): Observable<Ticket> {
    const baseUrl = this.configservice.getURL();
    const url = baseUrl + '/' + 'sessions/' + sessionId + '/calculate';
    alert("Creating a POST request to start calculation for: " + url);
    const request: HttpRequest = {
      httpMethod: HttpMethod.POST,
      path: url,
      body: { key: distributionContext.key }
    };

    alert("Distribituin succesfully started for session id: " + sessionId);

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

  // private createElements(objElems: any[]): Element[] {
  //   const result: Element[] = [];
  //   if (objElems) {
  //     objElems.forEach(objElem => {
  //       result.push(this.createElement(objElem));
  //     });
  //   }
  //   return result;
  // }

  // private createElement(objElem: any): Element {
  //   const newElem = new Element();
  //   if (objElem) {
  //     newElem.id = objElem.id;
  //     newElem.connectors = objElem.connectors;
  //     newElem.propertySet = new Map(Object.entries(objElem.propertySet));
  //   }
  //   return newElem;
  // }
}
