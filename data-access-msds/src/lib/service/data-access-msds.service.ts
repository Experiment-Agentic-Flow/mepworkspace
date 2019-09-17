/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { of, Observable, forkJoin, EMPTY } from 'rxjs';
import { map, reduce, concatMap, startWith } from 'rxjs/operators';

import { Manufacturer } from '../models/manufacturer';
import { ProductLine } from '../models/productline';

@Injectable({
  providedIn: 'root'
})
export class DataAccessMsdsService {
  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  /**
   * Max step for pagination of msds service
   */
  private readonly maxStep = 500;

  /**
   * First page number of msds service
   */
  private readonly firstPage = 1;

  /**
   * Tags used to get data from json response
   */

  private readonly attributeSetsItemData = 'attributeSets.item.data';
  private readonly manufacturerItemData = 'item.data.manufacturer';
  private readonly idAttr = 'id';
  private readonly nameAttr = 'name';
  private readonly manufacturerAttr = 'manufacturer';

  /**
   * Base url of  msds service
   */
  private readonly baseUrl =
    'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/';

  /**
   * Manufacturer url of msds service
   */
  private readonly manufacturerUrl = `${this.baseUrl}ManufacturerCollections/list?CurrentPage=
                                      ${this.firstPage}&ItemsOnPage=${this.maxStep}`;

  /**
   * Product line url of msds service
   */
  private readonly productLineUrl = `${this.baseUrl}ProductLineCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}`;

  /**
   * Sheet url of msds service
   */
  private readonly sheetUrl = (discipline: string, categories: string[]) => {
    let newUrl = `${this.baseUrl}SheetCollections/list?CurrentPage=${this.firstPage}&&ItemsOnPage=${this.maxStep}&&Fields=item.data.manufacturer`;

    if (categories.length > 0) {
      let filterUrl = this.stringEmpty;
      categories.forEach(category => {
        filterUrl += `MEPInformation.data.category="${category.toUpperCase()}"||`;
      });

      if (filterUrl.endsWith('||')) {
        filterUrl = filterUrl.substring(0, filterUrl.length - 2);
      }

      if (discipline) {
        filterUrl += `&&MEPInformation.data.module="${discipline}"`;
      }
      newUrl += `&&Filters=` + encodeURIComponent(filterUrl);
    }
    return newUrl;
    // tslint:disable-next-line: semicolon
  };

  constructor(private readonly httpClient: HttpClient) {}

  /**
   *
   * Gets filtered manufacturers  by discipline and fitting with their coresponding productlines
   * @param discipline:string
   * @param fitting:string
   * @returns manufacturers
   */
  getManufacturersAndProductLines(
    discipline: string,
    fittings: string[]
  ): Observable<Array<Manufacturer>> {
    const filteredManufacturers$ = forkJoin([
      this.getBatchData(this.sheetUrl(discipline, fittings)),
      this.getBatchData(this.manufacturerUrl),
      this.getBatchData(this.productLineUrl)
    ]).pipe(
      map(resultColection => ({
        sheets: resultColection[0].map(item => item[this.manufacturerItemData]),
        manufacturers: this.mapManufacturers(resultColection[1]),
        productLines: this.mapProductLines(resultColection[2])
      })),
      map(resultColection => {
        // filter the manufacturers by discipline and fitting (using the sheets)
        const manufacturers = resultColection.manufacturers.filter(
          (manufacturer: { id: string }) =>
            resultColection.sheets.includes(manufacturer.id)
        );

        // add the coresponding productlines to the manufacturers
        manufacturers.forEach(manufacturer => {
          manufacturer.productLineList = resultColection.productLines.filter(
            m => m.manufacturerId === manufacturer.id
          );
        });

        return manufacturers;
      })
    );
    return filteredManufacturers$;
  }

  /**
   * Maps data to product line
   * @param queryResult:any
   * @returns data to product line
   */
  mapProductLines(queryResult: any): Array<ProductLine> {
    const list: Array<ProductLine> = new Array<ProductLine>();
    if (!queryResult || queryResult.length < 1) {
      return list;
    }

    for (const entry of queryResult) {
      const itemData = this.getJsonProperty(entry, this.attributeSetsItemData);
      const element: ProductLine = {
        id: this.getJsonProperty(entry, this.idAttr),
        name: this.getJsonProperty(itemData, this.nameAttr),
        manufacturerId: this.getJsonProperty(itemData, this.manufacturerAttr)
      };
      list.push(element);
    }
    return list;
  }

  /**
   * Maps data to filter item
   * @param queryResult :any
   * @returns Array<Manufacturer>
   */
  mapManufacturers(queryResult: any): Array<Manufacturer> {
    const list: Array<Manufacturer> = new Array<Manufacturer>();
    if (!queryResult || queryResult.length < 1) {
      return list;
    }

    for (const entry of queryResult) {
      const itemData = this.getJsonProperty(entry, this.attributeSetsItemData);
      const element: Manufacturer = {
        id: this.getJsonProperty(entry, this.idAttr),
        name: this.getJsonProperty(itemData, this.nameAttr),
        productLineList: []
      };
      list.push(element);
    }
    return list;
  }

  /**
   * Gets data from MS DS
   * @returns collection list
   */
  getCollectionList(fitting: string, productLine: string): Observable<any> {
    if (fitting && productLine) {
      const url =
        `${this.baseUrl}ComponentCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}&Filters=` +
        encodeURIComponent(
          `item.data.category="${fitting.toUpperCase()}"&&item.data.productLine="${productLine}"`
        );

      return this.getBatchData(url);
    }
    return of(EMPTY);
  }

  // -----------------------------valve-----------------------------------------------

  productsUrl = (
    manufacturers: string[],
    categories: string[],
    diameter: number,
    currentPage = this.firstPage,
    itemsOnPage = this.maxStep
  ) => {
    let filters = '';
    if (diameter) {
      filters += `attributeSets.catalogArticle.data.Diameter1=${diameter}&&`;
    }
    if (manufacturers && manufacturers.length > 0) {
      filters += filters ? '(' : '';
      manufacturers.forEach(manufacturer => {
        filters += `item.data.manufacturer="${manufacturer}"||`;
      });
      if (filters.endsWith('||')) {
        filters = filters.substring(0, filters.length - 2);
      }
      filters += filters.includes('(') ? ')' : '';
      filters += '&&';
    }

    if (categories && categories.length > 0) {
      filters += filters ? '(' : '';
      categories.forEach(category => {
        filters += `item.data.category="${category}"||`;
      });
    }

    if (filters.endsWith('&&') || filters.endsWith('||')) {
      filters = filters.substring(0, filters.length - 2);
    }
    filters += filters.includes('(') ? ')' : '';

    if (filters) {
      return (
        `${this.baseUrl}ComponentCollections/list?CurrentPage=${currentPage}&&ItemsOnPage=${itemsOnPage}&&Filters=` +
        encodeURIComponent(filters)
      );
    }
    return `${this.baseUrl}ComponentCollections/list`;
    // tslint:disable-next-line: semicolon
  };

  /**
   * Gets data from MS DS
   * @returns collection list
   */
  getProductList(
    categories: string[],
    manufacturers: string[],
    diameter: number
  ): Observable<any> {
    return this.getBatchData(
      this.productsUrl(manufacturers, categories, diameter)
    );
  }

  getDiameters(
    categories: string[],
    manufacturers: string[]
  ): Observable<Array<any>> {
    let url = `${this.baseUrl}ComponentCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}
    &Fields=attributeSets.catalogArticle.data.Diameter1,item.data.category,item.data.manufacturer,item.data.productLine&Filters=`;

    let filters = '';

    if (manufacturers && manufacturers.length > 0) {
      filters += filters ? '(' : '';
      manufacturers.forEach(manufacturer => {
        filters += `item.data.manufacturer="${manufacturer}"||`;
      });
    }

    if (categories && categories.length > 0) {
      filters += filters ? '(' : '';
      categories.forEach(category => {
        filters += `item.data.category="${category}"||`;
      });
    }

    if (filters.endsWith('&&') || filters.endsWith('||')) {
      filters = filters.substring(0, filters.length - 2);
    }
    filters += filters.includes('(') ? ')' : '';

    url += encodeURIComponent(filters);

    return this.getBatchData(url);
  }

  // -----------------------------valve-----------------------------------------------

  /**
   * Gets http headers
   * @returns http headers
   */
  getHttpHeaders(): HttpHeaders {
    return new HttpHeaders();
  }

  /**
   * Gets json property
   * @param source:any
   * @param element:any
   * @returns any
   */
  getJsonProperty(source: any, element: any) {
    if (!source || !element) {
      return this.noPropValue;
    }

    element = element.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
    element = element.replace(/^\./, this.stringEmpty); // strip a leading dot
    const chunks = element.split('.');
    for (let i = 0, n = chunks.length; i < n; ++i) {
      const k = chunks[i];

      if (k in source) {
        source = source[k];
      } else {
        return this.noPropValue;
      }
    }
    return source;
  }

  /**
   * Gets data - without pagination
   * @param url :string
   * @returns Observable<any>
   */
  getData(url: string): Observable<any> {
    return this.httpClient.get(url);
  }

  /**
   * Get data from msds service - with pagination
   * @param url :string
   * @returns Observable<any>
   */
  private getBatchData(url: string): Observable<any> {
    return this.batchGet(this.getOnePage, {
      url,
      http: this.httpClient,
      pageToken: false,
      pageNumber: this.firstPage
    }).pipe(
      map(batch => ({
        data: batch.data
      })),
      reduce((accumulated, newBatch) => {
        if (accumulated) {
          newBatch.data = accumulated.data.concat(newBatch.data);
        }
        return newBatch;
      }),
      map(result => result.data)
    );
  }

  /**
   * Batchs get
   * @param getter :any
   * @param params :any
   * @returns Observable<any>
   */
  private batchGet(getter: any, params: any): Observable<any> {
    return getter(params).pipe(
      concatMap((result: any) => {
        if (!result.nextParams || !result.nextParams.pageToken) {
          return of(result);
        } else {
          return this.batchGet(getter, result.nextParams).pipe(
            startWith(result)
          );
        }
      })
    );
  }

  /**
   * Gets one page
   * @param url, http, pageToken, pageNumber
   * @returns one page
   */
  private getOnePage({ url, http, pageToken, pageNumber }): Observable<any> {
    const regex = /CurrentPage=(\w+)/gi;

    url = url.replace(regex, `CurrentPage=${pageNumber}`);

    return http.get(url).pipe(
      map((data: any) => {
        const result = {
          data: data.data,
          nextParams: {
            url,
            http,
            pageToken: data.moreItems,
            pageNumber: ++pageNumber
          }
        };

        return result;
      })
    );
  }
}
