/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Discipline } from '@hcworkspace/teklamep/shared/utils/user-config';
import { forkJoin, Observable, of } from 'rxjs';
import { concatMap, map, mergeMap, reduce, startWith } from 'rxjs/operators';
import { ProductLine } from '../..';
import { EType } from '../enums/eType';
import { ViewBodyFilter } from '../models/body-filter-property';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { FileResponse } from '../models/file-response';
import { Manufacturer } from '../models/manufacturer';
import { PropertyConstants } from '../util/property-constants';
import { PropertyMapping } from '../util/property-mapping';
import { IContentService } from './content-service.interface';

@Injectable({
  providedIn: 'root',
})
export class ContentService implements IContentService {
  private static viewId: string;
  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  /**
   * First page number of msds service
   */
  private readonly firstPage = 1;

  private readonly viewServiceBaseUrl: string;
  private readonly filesServiceBaseUrl: string;
  private readonly httpClient: HttpClient;

  constructor(httpClient: HttpClient, @Inject('topazV3ApiUrl') topazV3ApiUrl: string) {
    this.viewServiceBaseUrl = `${topazV3ApiUrl}views/v3/`;
    this.filesServiceBaseUrl = `${topazV3ApiUrl}files/v3/`;
    this.httpClient = httpClient;
  }

  /**
   *
   * Gets filtered manufacturers by discipline and fitting with their coresponding productlines
   * @param discipline:string
   * @param fittings:string
   * @returns manufacturers
   */
  getManufacturersAndProductLines(discipline: string, fittings: string[]): Observable<Manufacturer[]> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    const fittingsFilter: ViewBodyFilter = {
      property: PropertyConstants.ProductClass,
      values: fittings.map((fitting) => PropertyMapping.ProductClassNameMap.get(fitting)),
    };
    let manufacturersList = [];
    return this.getProductClassifications(PropertyConstants.ManufacturerName, [disciplineFilter, fittingsFilter]).pipe(
      map((data) => (data as any).classifications.items),
      mergeMap((manufacturers) => {
        const requests = [];
        manufacturersList = manufacturers;
        manufacturers.forEach((manufacturer) => {
          requests.push(
            this.getProductClassifications(PropertyConstants.ProductLine, [
              disciplineFilter,
              fittingsFilter,
              { property: PropertyConstants.ManufacturerName, values: [manufacturer] },
            ])
          );
        });
        return forkJoin(requests);
      }),
      map((productLines): Manufacturer[] => {
        const list: Manufacturer[] = [];
        productLines.forEach((productLine, index) => {
          const productLineNames = (productLine as any).classifications.items;
          list.push({
            id: manufacturersList[index],
            name: manufacturersList[index],
            categories: new Set<string>(),
            disabled: false,
            productLineList: productLineNames.map(
              (name): ProductLine => ({ id: name, name, manufacturerId: manufacturersList[index] })
            ),
          });
        });
        return list;
      })
    );
  }

  /**
   * Get the components for Es based on the filters
   * @param fitting
   * @param discipline
   * @param shape
   * @param productLine
   */
  getCollectionList(fitting: string, discipline: string, shape: string, productLine: string): Observable<any> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: [discipline],
    };
    const fittingsFilter: ViewBodyFilter = {
      property: PropertyConstants.ProductClass,
      values: [PropertyMapping.ProductClassNameMap.get(fitting)],
    };
    const productLineFilter: ViewBodyFilter = {
      property: PropertyConstants.ProductLine,
      values: [productLine],
    };
    let bodyFilters = [disciplineFilter, fittingsFilter, productLineFilter];
    if (PropertyMapping.ProductClassNameMap.get(fitting) === 'Pipe') {
      const fittingTypeFilter: ViewBodyFilter = {
        property: PropertyConstants.ProductType,
        values: [PropertyMapping.ProductClassNameMap.get(fitting)],
      };
      bodyFilters.push(fittingTypeFilter);
    }
    if (discipline !== Discipline.Piping) {
      const shapeFilter: ViewBodyFilter = {
        property: '',
        values: [],
      }; //add implementation for filtering based on shape
      bodyFilters = [...bodyFilters, shapeFilter];
    }
    return this.getAllComponents(bodyFilters);
  }

  /**
   * Get all components based on the viewFilters
   * @param viewBodyFilters
   */
  getAllComponents(viewBodyFilters: ViewBodyFilter[]) {
    const bodyParameters = this.createViewBodyParameters(viewBodyFilters);
    return this.httpClient.post<any>(this.getViewCreationUrl(), bodyParameters).pipe(
      concatMap((result) => {
        ContentService.viewId = result.viewId;
        return this.httpClient.get<any>(this.getViewSummaryUrl(result.viewId));
      }),
      mergeMap((viewSummary) => {
        const requests: Observable<any>[] = [];
        const numberOfRequests = Math.ceil(viewSummary.itemCount / 100);
        for (let i = 1; i <= numberOfRequests; i++) {
          requests.push(this.httpGet(this.getComponentsUrl(viewSummary.viewId, i)));
        }
        const numberOfConcurrentRequests = 10;
        return this.getBatchData(this.batchGetJoinedRequests(requests, numberOfConcurrentRequests));
      })
    );
  }

  /**
   * Get components based on view filters and components filters
   * @param viewBodyFilters view filters
   * @param componentsBodyFilters components filters
   */
  getComponents(viewBodyFilters: ViewBodyFilter[], componentsBodyFilters: ComponentBodyFilter[]) {
    const bodyParameters = this.createViewBodyParameters(viewBodyFilters);
    return this.httpClient.post<any>(this.getViewCreationUrl(), bodyParameters).pipe(
      concatMap((result) => {
        ContentService.viewId = result.viewId;
        const bodyParameters = this.createComponentsBodyParameters(componentsBodyFilters);
        return this.getBatchData(
          this.batchGet({
            url: this.getComponentsUrl(result.viewId),
            bodyParameters: bodyParameters,
            pageToken: false,
            pageNumber: this.firstPage,
          })
        );
      })
    );
  }

  /**
   * Get an unique set of classification property based on body filters
   * @param classifyBy Property to get
   * @param bodyFilters additional filters
   */
  getProductClassifications(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Observable<any> {
    const bodyParameters = this.createViewBodyParameters(bodyFilters);
    return this.httpClient.post(this.getProductClassificationUrl(classifyBy), bodyParameters);
  }

  getProductById(id: string): Observable<any> {
    return of(id);
  }
  getProductLineById(id: string): Observable<any> {
    return of(id);
  }
  getManufacturerById(id: string): Observable<any> {
    return of(id);
  }

  /**
   * Get components paginatated based on filters
   * @param viewBodyFilters
   * @param componentBodyFilers
   * @param pageIndex
   * @param numberOfItemsOnPage
   */
  getPaginatedDataByFilters(
    viewBodyFilters: ViewBodyFilter[],
    componentBodyFilers: ComponentBodyFilter[],
    pageIndex: number,
    numberOfItemsOnPage: number
  ): Observable<any> {
    const viewBodyParameters = this.createViewBodyParameters(viewBodyFilters);
    return this.httpClient.post<any>(this.getViewCreationUrl(), viewBodyParameters).pipe(
      mergeMap((result) => {
        ContentService.viewId = result.viewId;
        const bodyParameters = this.createComponentsBodyParameters(componentBodyFilers);
        return this.httpClient.post(
          this.getComponentsUrl(result.viewId, pageIndex, numberOfItemsOnPage),
          bodyParameters
        );
      })
    );
  }

  /**
   * Get the file data from topaz file service
   * @param fileIds Id of the file
   */
  getFiles(fileIds: string[]): Observable<FileResponse> {
    const filesUrl = this.getFilesUrl(fileIds);
    return this.httpClient.get<FileResponse>(filesUrl);
  }

  /**
   * Gets json property
   * @param source any
   * @param element any
   * @param [type] default EType.String
   * @returns propertyValue or NaN or -
   */
  getJsonProperty(source: any, element: any, type: EType = EType.String) {
    if (!source || !element) {
      return this.getNoPropertyValue(type);
    }

    element = element.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
    element = element.replace(/^\./, this.stringEmpty); // strip a leading dot
    const chunks = element.split('.');
    for (const chunk of chunks) {
      if (source && chunk in source) {
        source = source[chunk];
      } else {
        return this.getNoPropertyValue(type);
      }
    }

    if (source !== undefined && source !== null && source !== this.stringEmpty) {
      return source;
    } else {
      return this.getNoPropertyValue(type);
    }
  }

  /**
   * Delete the current view
   */
  deleteView() {
    this.httpClient.delete(this.getViewDeletionUrl(ContentService.viewId));
  }

  /* Returns default property value based on eType
   */
  private getNoPropertyValue(type: EType): string | number {
    if (type === EType.Number) {
      return NaN;
    }
    return this.noPropValue;
  }

  /**
   * Get the product classification Url
   * @param classifyBy
   */
  private getProductClassificationUrl(classifyBy: string) {
    return `${this.viewServiceBaseUrl}ProductClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;
  }

  /**
   * Get the view creation url
   * @param viewName
   */
  private getViewCreationUrl(viewName = 'ContentUi') {
    return `${this.viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
  }

  /**
   * Get the view summary url
   * @param viewName
   */
  private getViewSummaryUrl(viewId: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}`;
  }

  /**
   * Get the view deletion url
   * @param viewId
   */
  private getViewDeletionUrl(viewId: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}`;
  }

  /**
   * Get the components url
   * @param viewId
   * @param pageSize
   * @param pageNumber
   */
  private getComponentsUrl(viewId: string, pageNumber = this.firstPage, pageSize = 100) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}/Components?pagination.pageSize=${pageSize}&pagination.pageNumber=${pageNumber}`;
  }

  /**
   * Get the files url
   * @param fileIds
   */
  private getFilesUrl(fileIds: string[]) {
    let fileIdsString = this.stringEmpty;
    fileIds.forEach((element) => {
      fileIdsString = `${fileIdsString},${element}`;
    });
    return `${this.filesServiceBaseUrl}Files?FileIds=${fileIdsString}`;
  }

  /**
   * Create the request body string based on the filters
   * @param viewBodyFilters
   */
  private createViewBodyParameters(viewBodyFilters: ViewBodyFilter[]): string {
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
  private createComponentsBodyParameters(componentBodyFilers: ComponentBodyFilter[]): string {
    if (!componentBodyFilers) {
      return this.stringEmpty;
    }

    if (componentBodyFilers.length === 0) {
      const getAllComponentsFilter: ComponentBodyFilter = {
        property: 'attributes',
        attribute: 'Units',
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
  private getBatchData(batchGetFunction: Observable<any>): Observable<any> {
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
  private batchGet(params: any): Observable<any> {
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
  private batchGetJoinedRequests(requests: Observable<any>[], numberOfConcurrentRequests: number): Observable<any> {
    return this.getJoinedRequests(requests, numberOfConcurrentRequests).pipe(
      concatMap((result: any) => {
        console.log(result);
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
  private httpPost(url: string, bodyParameters: any) {
    return this.httpClient.post(url, bodyParameters);
  }

  /**
   * Http get
   * @param url
   * @param bodyParameters
   */
  private httpGet(url: string) {
    return this.httpClient.get(url);
  }

  private getJoinedRequests(requests: Observable<any>[], numberOfConcurrentRequests: number): Observable<any> {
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
  private getOnePage({ url, bodyParameters, pageToken, pageNumber }): Observable<any> {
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
