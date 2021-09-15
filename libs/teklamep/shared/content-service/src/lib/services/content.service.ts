/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Discipline } from '@hcworkspace/teklamep/shared/utils/user-config';
import { forkJoin, Observable, of } from 'rxjs';
import { concatMap, map, mergeMap, reduce, startWith, switchMap } from 'rxjs/operators';
import { ProductLine } from '../..';
import { EType } from '../enums/eType';
import { ViewBodyFilter } from '../models/body-filter-property';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { Manufacturer } from '../models/manufacturer';
import { Value } from '../set-extend/value.entity';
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
  private readonly httpClient: HttpClient;

  constructor(httpClient: HttpClient, @Inject('topazV3ApiUrl') topazV3ApiUrl: string) {
    this.viewServiceBaseUrl = `${topazV3ApiUrl}views/`;
    this.httpClient = httpClient;
  }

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
            this.httpClient.post(
              this.getProductClassificationUrl(PropertyConstants.ProductLine),
              this.createViewBodyParameters([
                disciplineFilter,
                fittingsFilter,
                { property: PropertyConstants.ManufacturerName, values: [manufacturer] },
              ])
            )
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
    if (discipline !== Discipline.Piping) {
      const shapeFilter: ViewBodyFilter = {
        property: '',
        values: [],
      }; //add implementation
      bodyFilters = [...bodyFilters, shapeFilter];
    }
    const bodyParameters = this.createViewBodyParameters(bodyFilters);
    return this.httpClient.post<any>(this.getViewCreationUrl(PropertyConstants.ManufacturerName), bodyParameters).pipe(
      concatMap((result) => {
        ContentService.viewId = result.viewId;
        const bodyParameters = this.createComponentsBodyParameters([]);
        return this.getBatchData(this.getComponentsUrl(result.viewId), bodyParameters);
      }),
      map((result) => result)
    );
  }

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

  getProductListWithPagination(
    categories: string[],
    manufacturers: string[],
    diameter: string,
    searchedWord: string,
    resetPage = false
  ): Observable<any> {
    console.log('getProductListWithPagination');
    throw new Error('Method not implemented.');
  }
  getDiameters(categories: string[], manufacturers: string[]): Observable<Value[]> {
    console.log('getDiameters');
    throw new Error('Method not implemented.');
  }
  getSuggestionsList(searchedWord: string): Observable<any> {
    console.log('getSuggestionsList');
    throw new Error('Method not implemented.');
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

  private getProductClassificationUrl(classifyBy: string) {
    return `${this.viewServiceBaseUrl}ProductClassifications?ClassifyBy=${classifyBy}&pagination.pageSize=1000`;
  }

  private getViewCreationUrl(viewName = 'ContentUi') {
    return `${this.viewServiceBaseUrl}ComponentViews?viewName=${viewName}`;
  }

  private getViewDeletionUrl(viewId: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}`;
  }

  private getComponentsUrl(viewId: string) {
    return `${this.viewServiceBaseUrl}ComponentViews/${viewId}/Components?pagination.pageSize=100&pagination.pageNumber=${this.firstPage}`;
  }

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
      ${jsonString}
      `;
    });

    body = `${body}
        ]
      }`;

    return body;
  }

  private createComponentsBodyParameters(componentBodyFilers: ComponentBodyFilter[]): string {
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
      ${jsonString}
      `;
    });

    body = `${body}
        ]
      }`;

    return body;
  }

  /**
   * Get data from msds service - with pagination
   * @param url :string
   * @returns Observable<any>
   */
  private getBatchData(url: string, bodyParameters: any): Observable<any> {
    return this.batchGet({
      url,
      bodyParameters: bodyParameters,
      pageToken: false,
      pageNumber: this.firstPage,
    }).pipe(
      map((batch) => {
        return {
          data: batch.data,
        };
      }),
      reduce((accumulated, newBatch) => {
        if (accumulated) {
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
        if (!result.nextParams || !result.nextParams.pageToken) {
          return of(result);
        } else {
          return this.batchGet(result.nextParams).pipe(startWith(result));
        }
      })
    );
  }

  /**
   * Http get
   * @param url request
   * @returns http response
   */
  private httpGet(url: string, bodyParameters: any) {
    return this.httpClient.post(url, bodyParameters);
  }

  /**
   * Gets one page
   * @param url, http, pageToken, pageNumber
   * @returns one page
   */
  private getOnePage({ url, bodyParameters, pageToken, pageNumber }): Observable<any> {
    const regex = /pageNumber=(\w+)/gi;

    url = url.replace(regex, `pageNumber=${String(pageNumber)}`);

    return this.httpGet(url, bodyParameters).pipe(
      map((data: any) => {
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
