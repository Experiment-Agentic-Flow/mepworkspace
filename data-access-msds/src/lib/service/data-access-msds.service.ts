/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { of, Observable, forkJoin, EMPTY } from 'rxjs';
import { map, reduce, concatMap, startWith } from 'rxjs/operators';

import { Manufacturer } from '../models/manufacturer';
import { ProductLine } from '../models/productline';
import { EType } from '../enums/eType';
import { Value } from '../set-extend/value.entity';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import '@contentselectorworkspacenew/shared/set-extend';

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
   * Constant to adjust length of URLs
   */
  private readonly urlLengthAdjust = 2;

  /**
   * Tags used to get data from json response
   */

  private readonly attributeSetsItemData = 'attributeSets.item.data';
  private readonly manufacturerItemData = 'item.data.manufacturer';
  private readonly attributeSetsCatalogData =
    'attributeSets.catalogArticle.data';
  private readonly idAttr = 'id';
  private readonly nameAttr = 'name';
  private readonly manufacturerAttr = 'manufacturer';
  private readonly d1Description = `${this.attributeSetsCatalogData}.diameter1Description`;
  private readonly d1 = `${this.attributeSetsCatalogData}.diameter1`;
  private readonly category = 'item.data.category';
  private readonly mepInformationCategory = 'mepInformation.data.category';

  private currentPage = 1;

  /**
   * Base url of  msds service
   */
  private readonly baseUrl: string;

  constructor(
    private readonly httpClient: HttpClient,
    @Inject('msdsApiUrl') msdsApiUrl: string
  ) {
    this.baseUrl = msdsApiUrl;
  }

  /**
   * Manufacturer url of msds service
   */
  private readonly manufacturerUrl = (baseUrl: string) =>
    `${baseUrl}ManufacturerCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}`

  /**
   * Product line url of msds service
   */
  private readonly productLineUrl = (baseUrl: string) =>
    `${baseUrl}ProductLineCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}`

  /**
   * Sheet url of msds service
   */
  private readonly sheetUrl = (
    baseUrl: string,
    discipline: string,
    categories: string[]
  ) => {
    let newUrl = `${baseUrl}SheetCollections/list?CurrentPage=${this.firstPage}&ItemsOnPage=${this.maxStep}&Fields=item.data.manufacturer,mepInformation.data.category`;

    let filterUrl = this.stringEmpty;
    if (categories && categories.length > 0) {
      categories.forEach(category => {
        // this filter - MEPInformation - must remain with pascalCase because topaz request it like this
        filterUrl += `MEPInformation.data.category="${category.toUpperCase()}"||`;
      });
    }

    if (filterUrl.endsWith('||')) {
      filterUrl = filterUrl.substring(
        0,
        filterUrl.length - this.urlLengthAdjust
      );
    }

    if (discipline) {
      const opperator = filterUrl ? '&&' : '';
      // this filter - MEPInformation - must remain with pascalCase because topaz request it like this
      filterUrl += `${opperator}MEPInformation.data.module="${discipline}"`;
    }
    newUrl += `&Filters=${encodeURIComponent(filterUrl)}`;

    return newUrl;
  }

  mapDiameters(queryResult: any): Array<Value> {
    const list: Array<Value> = new Array<Value>();
    const diameterSet: Set<Value> = new Set<Value>();
    if (!queryResult || queryResult.length < 1) {
      return [];
    }

    queryResult.forEach(entry => {
      const d1SortingValue = entry[this.d1];
      const d1Value = entry[this.d1Description];
      if (d1SortingValue && d1Value) {
        const element: Value = {
          sortingValue: d1SortingValue,
          value: d1Value,
          displayValue: d1Value,
          disabled: false,
          dictionary: [
            {
              category: entry[this.category],
              manufacturer: entry[this.manufacturerItemData]
            }
          ]
        };
        list.push(element);
      }
    });

    list.forEach(diam => {
      diameterSet.addValue(diam);
    });

    diameterSet.forEach(diameter => {
      list.forEach(d => {
        if (d.value && diameter.value && d.value === diameter.value) {
          diameter.dictionary.push({
            category: d.dictionary.values().next().value.category,
            manufacturer: d.dictionary.values().next().value.manufacturer
          });
          diameter.dictionary = diameter.dictionary.filter(
            (value, index, array) =>
              !array.filter(
                (v, i) =>
                  JSON.stringify(value) === JSON.stringify(v) && i < index
              ).length
          );
        }
      });
    });
    return Array.from(diameterSet);
  }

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
    const sheetsIndex = 0;
    const manufacturersIndex = 1;
    const productLinesIndex = 2;
    return forkJoin([
      this.getBatchData(this.sheetUrl(this.baseUrl, discipline, fittings)),
      this.getBatchData(this.manufacturerUrl(this.baseUrl)),
      this.getBatchData(this.productLineUrl(this.baseUrl))
    ]).pipe(
      map(resultColection => ({
        sheets: resultColection[sheetsIndex],
        manufacturers: this.mapManufacturers(
          resultColection[manufacturersIndex]
        ),
        productLines: this.mapProductLines(resultColection[productLinesIndex])
      })),
      map(resultColection => {
        // filter the manufacturers by discipline and fitting (using the sheets)
        const manufacturers = resultColection.manufacturers.filter(
          (manufacturer: { id: string }) =>
            resultColection.sheets
              .map(item => item[this.manufacturerItemData])
              .includes(manufacturer.id)
        );

        // add the coresponding productlines to the manufacturers
        manufacturers.forEach(manufacturer => {
          manufacturer.categories = new Set<string>();
          manufacturer.productLineList = resultColection.productLines.filter(
            m => m.manufacturerId === manufacturer.id
          );
          resultColection.sheets.forEach(sheet => {
            if (
              manufacturer.id === sheet[this.manufacturerItemData] &&
              sheet[this.mepInformationCategory]
            ) {
              manufacturer.categories.add(sheet[this.mepInformationCategory]);
            }
          });
        });

        return manufacturers;
      })
    );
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
      if (itemData !== this.noPropValue) {
        const element: ProductLine = {
          id: this.getJsonProperty(entry, this.idAttr),
          name: this.getJsonProperty(itemData, this.nameAttr),
          manufacturerId: this.getJsonProperty(itemData, this.manufacturerAttr)
        };
        if (
          element.id !== this.noPropValue &&
          element.name !== this.noPropValue
        ) {
          list.push(element);
        }
      }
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
      if (itemData !== this.noPropValue) {
        const element: Manufacturer = {
          id: this.getJsonProperty(entry, this.idAttr),
          name: this.getJsonProperty(itemData, this.nameAttr),
          productLineList: [],
          disabled: false,
          categories: new Set<string>()
        };
        if (
          element.id !== this.noPropValue &&
          element.name !== this.noPropValue
        ) {
          list.push(element);
        }
      }
    }
    return list;
  }

  /**
   * Gets data from MS DS
   * @returns collection list
   */
  getCollectionList(fitting: string, productLine: string): Observable<any> {
    if (fitting && productLine) {
      const url = `${this.baseUrl}ComponentCollections/list?CurrentPage=${
        this.firstPage
      }&ItemsOnPage=${this.maxStep}&Filters=${encodeURIComponent(
        `item.data.category="${fitting.toUpperCase()}"&&item.data.productLine="${productLine}"`
      )}`;
      return this.getBatchData(url);
    }
    return EMPTY;
  }

  /**
   * Get model by id
   * @param id :string
   * @returns  Observable<any>
   */
  private getModelById(modelUrl: string, id: string): Observable<any> {
    // unique method to simply fetch models from api endpoints
    if (!modelUrl || !id) {
      return EMPTY;
    }
    const url = `${this.baseUrl}${modelUrl}/${id}`;
    return this.httpGetWithBearer(url);
  }

  /**
   * Get product by id
   * @param id :string
   * @returns  Observable<any>
   */
  getProductById(id: string): Observable<any> {
    return this.getModelById('Components', id);
  }

  /**
   * Get productLine by id
   * @param id :string
   * @returns  Observable<any>
   */
  getProductLineById(id: string): Observable<any> {
    return this.getModelById('ProductLines', id);
  }

  /**
   * Get manufacturer by id
   * @param id :string
   * @returns  Observable<any>
   */
  getManufacturerById(id: string): Observable<any> {
    return this.getModelById('Manufacturers', id);
  }

  /**
   * Set Url Atrribute
   * @param listOfAttributes :string[]
   * @param attributePath :string
   * @returns string
   */
  private readonly setUrlAttribute = (
    listOfAttributes: string[],
    attributePath: string
  ) => {
    let url = this.stringEmpty;
    if (listOfAttributes && listOfAttributes.length > 0) {
      url += '(';
      listOfAttributes.forEach(manufacturer => {
        url += `${attributePath}="${manufacturer}"||`;
      });

      url = url.substring(0, url.length - this.urlLengthAdjust);

      url += ')';
    }
    return url;
    // tslint:disable-next-line: semicolon
  };

  // -----------------------------valve-----------------------------------------------

  productsUrl = (
    manufacturers: string[],
    categories: string[],
    diameter: string,
    searchedWord: string,
    itemsOnPage = 11
  ) => {
    let filters = this.stringEmpty;
    // set diameter filter
    if (diameter) {
      filters += `${this.d1Description}="${diameter}"&&`;
    }

    // set manufacturer filter
    const manufacturersUrl = this.setUrlAttribute(
      manufacturers,
      this.manufacturerItemData
    );
    if (manufacturersUrl) {
      filters += `${manufacturersUrl}&&`;
    }

    // set categories filter
    const categoriesUrl = this.setUrlAttribute(categories, this.category);
    if (categoriesUrl) {
      filters += `${categoriesUrl}`;
    }

    if (filters.endsWith('&&')) {
      filters = filters.substring(0, filters.length - this.urlLengthAdjust);
    }
    let searchTerm = this.stringEmpty;
    const minimumLength = 2;
    if (searchedWord && searchedWord.length > minimumLength) {
      const array = searchedWord.split(' ');
      array.forEach(word => {
        if (word) {
          searchTerm += `${word},`;
        }
      });
      // trim the last ',' from searchTerm
      const searchTermLengthAdjust = 1;
      searchTerm = searchTerm.substring(
        0,
        searchTerm.length - searchTermLengthAdjust
      );
      searchTerm = `&SearchTerm=${encodeURIComponent(searchTerm)}`;
    }
    if (filters) {
      return `${this.baseUrl}ComponentCollections/list?CurrentPage=${
        this.currentPage
      }&&ItemsOnPage=${itemsOnPage}&&Filters=${encodeURIComponent(
        filters
      )}${searchTerm}`;
    }
    return `${this.baseUrl}ComponentCollections/list`;
  }

  /**
   * Gets data from MS DS
   * @returns collection list
   */
  getProductListWithPagination(
    categories: string[],
    manufacturers: string[],
    diameter: string,
    searchedWord: string,
    resetPage = false
  ): Observable<any> {
    if (resetPage) {
      this.currentPage = 1;
    } else {
      this.currentPage++;
    }
    return this.batchGetOnePage(this.getOnePage, {
      url: this.productsUrl(manufacturers, categories, diameter, searchedWord),
      httpClient: this.httpClient,
      httpGetWithBearer: this.httpGetWithBearer,
      getHttpHeadersWithBearer: this.getHttpHeadersWithBearer,
      pageToken: false,
      pageNumber: this.currentPage
    }).pipe(
      map(batch => ({
        data: batch && batch.data ? batch.data : [],
        pageToken:
          batch && batch.nextParams ? batch.nextParams.pageToken : false
      }))
    );
  }

  getDiameters(
    categories: string[],
    manufacturers: string[]
  ): Observable<Array<Value>> {
    let url =
      this.baseUrl +
      'ComponentCollections/list?CurrentPage=' +
      this.firstPage +
      '&' +
      'ItemsOnPage=' +
      this.maxStep +
      '&Fields=' +
      this.d1 +
      ',' +
      this.d1Description +
      ',' +
      this.category +
      ',' +
      this.manufacturerItemData +
      ',' +
      'item.data.productLine&Filters=';

    let filters = this.stringEmpty;

    // set manufacturer filter
    const manufacturersUrl = this.setUrlAttribute(
      manufacturers,
      this.manufacturerItemData
    );
    if (manufacturersUrl) {
      filters += `${manufacturersUrl}&&`;
    }

    // set categories filter
    const categoriesUrl = this.setUrlAttribute(categories, this.category);
    if (categoriesUrl) {
      filters += `${categoriesUrl}`;
    }
    if (filters.endsWith('&&')) {
      const adjustValue = 2;
      filters = filters.substring(0, filters.length - adjustValue);
    }

    url += encodeURIComponent(filters);

    return this.getBatchData(url).pipe(
      map(queryResult => {
        return this.mapDiameters(queryResult);
      })
    );
  }

  /**
   * Gets suggestions list from MepSchemaDataService
   */
  getSuggestionsList(searchedWord: string): Observable<any> {
    if (searchedWord && searchedWord.length > 0) {
      const url = `${
        this.baseUrl
      }ComponentCollections/suggestions?phrase=${encodeURIComponent(
        searchedWord
      )}`;
      return this.httpGetWithBearer(url);
    }
    return EMPTY;
  }

  // -----------------------------valve-----------------------------------------------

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

    if (
      source !== undefined &&
      source !== null &&
      source !== this.stringEmpty
    ) {
      return source;
    } else {
      return this.getNoPropertyValue(type);
    }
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
   * Get data from msds service - with pagination
   * @param url :string
   * @returns Observable<any>
   */
  private getBatchData(url: string): Observable<any> {
    return this.batchGet(this.getOnePage, {
      url,
      httpClient: this.httpClient,
      httpGetWithBearer: this.httpGetWithBearer,
      getHttpHeadersWithBearer: this.getHttpHeadersWithBearer,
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
   * Batchs get
   * @param getter :any
   * @param params :any
   * @returns Observable<any>
   */
  private batchGetOnePage(getter: any, params: any): Observable<any> {
    return getter(params).pipe(
      concatMap((result: any) => {
        return of(result);
      })
    );
  }

  /**
   * Gets http headers including an authorization bearer
   * @returns http headers
   */
  public getHttpHeadersWithBearer(): HttpHeaders {
    let headers = new HttpHeaders();
    if (UserConfig.AccessToken) {
      headers = headers.set(
        'Authorization',
        `Bearer ${UserConfig.AccessToken}`
      );
    }
    return headers;
  }

  /**
   * Http get with bearer
   * @param url request
   * @returns http response
   */
  httpGetWithBearer(
    url: string,
    httpClient: HttpClient = this.httpClient,
    getHttpHeadersWithBearer = this.getHttpHeadersWithBearer
  ) {
    return httpClient.get(url, {
      headers: getHttpHeadersWithBearer()
    });
  }

  /**
   * Gets one page
   * @param url, http, pageToken, pageNumber
   * @returns one page
   */
  getOnePage({
    url,
    httpClient,
    httpGetWithBearer,
    getHttpHeadersWithBearer,
    pageToken,
    pageNumber
  }): Observable<any> {
    const regex = /CurrentPage=(\w+)/gi;

    url = url.replace(regex, 'CurrentPage=' + pageNumber);

    return httpGetWithBearer(url, httpClient, getHttpHeadersWithBearer).pipe(
      map((data: any) => {
        ++pageNumber;
        return {
          data: data.data,
          nextParams: {
            url,
            httpClient,
            httpGetWithBearer,
            getHttpHeadersWithBearer,
            pageToken: data.moreItems,
            pageNumber
          }
        };
      })
    );
  }
}
