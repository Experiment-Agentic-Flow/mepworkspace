/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { forkJoin, Observable, of } from 'rxjs';
import { concatMap, map, reduce, startWith } from 'rxjs/operators';
import { ComponentBodyFilter, ViewBodyFilter } from '../..';

@Injectable({
  providedIn: 'root',
})
export class ServiceHelper {
  private readonly stringEmpty = '';
  private readonly firstPage = 1;

  private readonly viewServiceBaseUrl: string;
  private readonly filesServiceBaseUrl: string;
  private readonly predefinedServiceUrl: string;
  private readonly contentDiscoveryServiceBaseUrl: string;
  private readonly httpClient: HttpClient;

  constructor(
    httpClient: HttpClient,
    @Inject('topazV3ApiUrl') topazV3ApiUrl: string,
    @Inject('predefinedServiceUrl') predefinedServiceUrl: string
  ) {
    this.viewServiceBaseUrl = `${topazV3ApiUrl}views/v3/`;
    this.filesServiceBaseUrl = `${topazV3ApiUrl}files/v3/`;
    this.contentDiscoveryServiceBaseUrl = `${topazV3ApiUrl}discovery/v3/`;
    this.predefinedServiceUrl = predefinedServiceUrl;
    this.httpClient = httpClient;
  }

  /**
   * Get the predefined service url
   */
  getPredefinedServiceUrl(category: string) {
    return `${this.predefinedServiceUrl}?category=${category}`;
  }

  /**
   * Get the component url based on component id
   * @param componentId
   */
  getComponentUrl(componentId: string) {
    return `${this.contentDiscoveryServiceBaseUrl}Components/${componentId}`;
  }

  /**
   * Get the components search url
   * @param componentId
   */
  getComponentsSearchUrl(pageNumber = this.firstPage, pageSize = 100) {
    return `${this.contentDiscoveryServiceBaseUrl}ComponentSearches?pagesize=${pageSize}&pagenumber=${pageNumber}`;
  }

  /**
   * Get the product classification Url
   * @param classifyBy
   */
  getProductClassificationUrl(classifyBy: string) {
    return `${this.viewServiceBaseUrl}ProductClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;
  }

    /**
   * Get the component classification Url
   * @param classifyBy
   */
  getComponentClassificationUrl(viewId:string, classifyBy: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}/ComponentClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;
  }
  
  /**
   * Get the view creation url
   * @param viewName
   */
  getViewCreationUrl(viewName: string) {
    return `${this.viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
  }

  /**
   * Get the view deletion url
   * @param viewId
   */
  getViewDeletionUrl(viewId: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}`;
  }

  /**
   * Get the view filters url
   * @param viewId
   * @param pageSize
   * @param pageNumber
   */
  getViewFiltersUrl(viewId: string, filterFields: string[]) {
    let fieldsQuery = filterFields[0];
    filterFields.slice(1).forEach((field) => {
      fieldsQuery += `,${field}`;
    });
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}/ComponentFilters?fields=${fieldsQuery}`;
  }

  /**
   * Get the components url
   * @param viewId
   * @param pageSize
   * @param pageNumber
   */
  getComponentsUrl(viewId: string, pageNumber = this.firstPage, pageSize = 100) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${pageNumber}`;
  }

  /**
   * Get the files url
   * @param fileIds
   */
  getFilesUrl(fileIds: string[]) {
    let fileIdsString = this.stringEmpty;
    fileIds.forEach((element) => {
      fileIdsString = `${fileIdsString},${element}`;
    });
    return `${this.filesServiceBaseUrl}Files?FileIds=${fileIdsString}`;
  }

  /**
   * Compose the view name based on the filters
   * @param viewBodyFilters
   * @returns A hash composed from the filters strings
   */
  composeViewName(viewBodyFilters: ViewBodyFilter[]): string {
    let hash = 0;
    const filtersString = []
      .concat(...viewBodyFilters.map((item) => item.values))
      .concat(viewBodyFilters.map((item) => item.property))
      .join(this.stringEmpty);
    for (let i = 0; i < filtersString.length; i++) {
      const char = filtersString.charCodeAt(i);
      hash = hash * 31 + char;
      hash = Math.imul(hash, 1);
    }
    return Math.abs(hash).toString();
  }

  createSearchBodyParameters(searchValue: string, viewBodyFilters: ViewBodyFilter[]) {
    let body = `
    {
      "search":{
        "text": "${searchValue}"
      },
      "filters": [
        {
          "property": "continentCode",
          "values": [
            "EU"
          ]
        }`;

    viewBodyFilters.forEach((filter) => {
      const jsonString = JSON.stringify(filter);
      body = `
          ${body}
          ,
          ${jsonString}`;
    });
    body = `${body}
            ]
          }`;

    return body;
  }

  /**
   * Create the request body string based on the filters
   * @param viewBodyFilters
   */
  createViewBodyParameters(viewBodyFilters: ViewBodyFilter[]): string {
    let body = `
    {
      "filters": [
        {
          "property": "continentCode",
          "values": [
            "EU"
          ]
        }`;

    viewBodyFilters.forEach((filter) => {
      const jsonString = JSON.stringify(filter);
      body = `
      ${body}
      ,
      ${jsonString}`;
    });
    body = `${body}
        ]
      }`;

    return body;
  }

  /**
   * Create the request body string based on the filters
   * @param componentBodyFilers
   */
  createComponentsBodyParameters(componentBodyFilers: ComponentBodyFilter[]): string {
    if (!componentBodyFilers) {
      return this.stringEmpty;
    }

    if (componentBodyFilers.length === 0) {
      const getAllComponentsFilter: ComponentBodyFilter = {
        field: 'Units',
        value: 'Metric',
        operand: 'eq',
      };
      componentBodyFilers.push(getAllComponentsFilter);
    }

    let body = `
    {
      "expressions": [`;

    componentBodyFilers.forEach((filter, index) => {
      const jsonString = JSON.stringify(filter);
      if (index > 0) {
        body = body + ',';
      }
      body = `
      ${body}
      ${jsonString}`;
    });
    body = `${body}
        ]
      }`;

    return body;
  }

  /**
   * Get data topaz service with pagination
   * @param url :string
   * @returns Observable<any>
   */
  getBatchData(batchGetFunction: Observable<any>): Observable<any> {
    return batchGetFunction.pipe(
      map((batch) => {
        return {
          data: batch.data,
        };
      }),
      reduce((accumulated, newBatch) => {
        if (accumulated && accumulated.data) {
          newBatch.data = accumulated.data.concat(newBatch.data);
        }
        return newBatch;
      }),
      map((result) => result.data)
    );
  }

  /**
   * Batchs get
   * @param getter :any
   * @param params :any
   * @returns Observable<any>
   */
  batchGet(params: any): Observable<any> {
    return this.getOnePage(params).pipe(
      concatMap((result: any) => {
        if (!result || !result.nextParams || !result.nextParams.pageToken) {
          return of(result);
        } else {
          return this.batchGet(result.nextParams).pipe(startWith(result));
        }
      })
    );
  }

  /**
   * Batchs get
   * @param getter :any
   * @param params :any
   * @returns Observable<any>
   */
  batchGetJoinedRequests(requests: Observable<any>[], numberOfConcurrentRequests: number): Observable<any> {
    return this.getJoinedRequests(requests, numberOfConcurrentRequests).pipe(
      concatMap((result: any) => {
        if (!result || !result.moreRequests) {
          return of(result);
        } else {
          return this.batchGetJoinedRequests(requests, numberOfConcurrentRequests).pipe(startWith(result));
        }
      })
    );
  }

  /**
   * Http post
   * @param url
   * @param bodyParameters
   */
  httpPost<T>(url: string, bodyParameters: any) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };
    return this.httpClient.post<T>(url, bodyParameters, httpOptions);
  }

  /**
   * Http get
   * @param url
   * @param bodyParameters
   */
  httpGet<T>(url: string) {
    return this.httpClient.get<T>(url);
  }

  /**
   * Http get
   * @param url
   * @param bodyParameters
   */
  httpDelete(url: string) {
    return this.httpClient.delete(url);
  }

  getJoinedRequests(requests: Observable<any>[], numberOfConcurrentRequests: number): Observable<any> {
    return forkJoin(requests.splice(0, numberOfConcurrentRequests)).pipe(
      map((results) => {
        return {
          data: results.map((result) => result.items).reduce((accumulator, value) => accumulator.concat(value), []),
          moreRequests: !requests.length ? false : true,
        };
      })
    );
  }
  /**
   * Gets one page
   * @param url
   * @param http
   * @param pageToken
   * @param pageNumber
   */
  getOnePage({ url, bodyParameters, pageToken, pageNumber }): Observable<any> {
    const regex = /pageNumber=(\w+)/gi;

    url = url.replace(regex, `pageNumber=${String(pageNumber)}`);

    return (bodyParameters ? this.httpPost(url, bodyParameters) : this.httpGet(url)).pipe(
      map((data: any) => {
        if (!data) {
          data = { items: [], totalPages: pageNumber };
        }
        ++pageNumber;
        return {
          data: data.items,
          nextParams: {
            url,
            bodyParameters,
            pageToken: data.totalPages >= pageNumber,
            pageNumber,
          },
        };
      })
    );
  }
}
