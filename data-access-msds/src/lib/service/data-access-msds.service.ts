import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProductLine } from '../models/productline';
import { of, Observable, forkJoin, empty } from 'rxjs';
import { map, reduce, concatMap, startWith } from 'rxjs/operators';
import { Manufacturer } from '../models/manufacturer';

@Injectable({
  providedIn: 'root'
})
export class DataAccessMsdsService {
  private readonly stringEmpty = '';
  private readonly noPropValue = '-';
  private readonly maxStep = 500;
  private readonly baseUrl =
    'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/';

  constructor(private readonly httpClient: HttpClient) {}

  /**
   * Gets http headers
   * @returns http headers
   */
  getHttpHeaders(): HttpHeaders {
    return new HttpHeaders();
  }

  /**
   * Gets json property
   * @param source
   * @param element
   * @returns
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
   * Gets manufacturers
   * @returns manufacturers
   */
  getManufacturersQueryResult(
    discipline: string,
    fitting: string
  ): Observable<Array<Manufacturer>> {
    const manufacturerUrl = `${
      this.baseUrl
    }ManufacturerCollections/list?CurrentPage=1&ItemsOnPage=${this.maxStep}`;
    const productLineUrl = `${
      this.baseUrl
    }ProductLineCollections/list?CurrentPage=1&ItemsOnPage=${this.maxStep}`;

    let filtersManufacturers$ = forkJoin(
      this.getSheetQueryResult(discipline, fitting),
      this.getBatchData(manufacturerUrl),
      this.getBatchData(productLineUrl)
    ).pipe(
      map(ev => ({
        sheets: ev[0].map(item => item['item.data.manufacturer']),
        manufacturers: this.mapManufacturers(ev[1]),
        productLines: this.mapProductLines(ev[2])
      })),
      map(rez => {
        let manufacturers = rez.manufacturers.filter(
          (manufacturer: { id: string }) => rez.sheets.includes(manufacturer.id)
        );

        manufacturers.forEach(element => {
          element.productLineList = rez.productLines.filter(
            m => m.manufacturerId === element.id
          );
        });

        console.log(manufacturers);
        return manufacturers;
      })
    );
    return filtersManufacturers$;
  }

  // /**
  //  * Gets product lines
  //  * @returns product lines
  //  */
  // getProductLinesQueryResult(
  //   discipline: string,
  //   fitting: string
  // ): Observable<Array<ProductLine>> {
  //   const url = `${
  //     this.baseUrl
  //   }ProductLineCollections/list?CurrentPage=1&ItemsOnPage=${this.maxStep}`;

  //   return this.getBatchData(url);
  // }
  /**
   * Gets product lines
   * @returns product lines
   */
  getSheetQueryResult(
    discipline: string,
    fitting: string
  ): Observable<Array<ProductLine>> {
    const url =
      `${this.baseUrl}SheetCollections/list?CurrentPage=1&&ItemsOnPage=${
        this.maxStep
      }&&Fields=item.data.manufacturer&&Filters=` +
      encodeURIComponent(
        `MEPInformation.data.category="${fitting.toLocaleUpperCase()}"&&MEPInformation.data.module="${discipline}"`
      );

    return this.getBatchData(url);
  }

  /**
   * Maps data to product line
   * @param queryResult
   * @returns data to product line
   */
  mapProductLines(queryResult: any): Array<ProductLine> {
    const list: Array<ProductLine> = new Array<ProductLine>();
    if (!queryResult || queryResult.length < 1) {
      return list;
    }

    for (const entry of queryResult) {
      const itemData = this.getJsonProperty(entry, 'attributeSets.item.data');
      const element: ProductLine = {
        id: this.getJsonProperty(entry, 'id'),
        name: this.getJsonProperty(itemData, 'name'),
        manufacturerId: this.getJsonProperty(itemData, 'manufacturer')
      };
      list.push(element);
    }
    return list;
  }

  /**
   * Maps data to filter item
   * @param queryResult
   * @returns
   */
  mapManufacturers(queryResult: any) {
    const list: Array<Manufacturer> = new Array<Manufacturer>();
    if (!queryResult || queryResult.length < 1) {
      return list;
    }

    for (const entry of queryResult) {
      const itemData = this.getJsonProperty(entry, 'attributeSets.item.data');
      const element: Manufacturer = {
        id: this.getJsonProperty(entry, 'id'),
        name: this.getJsonProperty(itemData, 'name'),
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
      //let f = fitting.toUpperCase();
      let url =
        `${this.baseUrl}ComponentCollections/list?CurrentPage=1&ItemsOnPage=${
          this.maxStep
        }&Filters=` +
        encodeURIComponent(
          `item.data.category=${fitting.toUpperCase()}&&item.data.productLine=${productLine}`
        );
      if (url) {
        return this.getBatchData(url);
      }
    }
    return of(empty);
  }

  /**
   * Gets data - without pagination
   * @param url
   * @returns
   */
  getData(url: string): Observable<any> {
    return this.httpClient.get(url);
  }

  /**
   * Get data from msds service - with pagination
   * @param url
   * @returns
   */
  private getBatchData(url: string): Observable<any> {
    return this.batchGet(this.getOnePage, {
      url: url,
      http: this.httpClient,
      pageToken: false,
      pageNumber: 1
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
   * @param getter
   * @param params
   * @returns
   */
  private batchGet(getter: any, params: any): Observable<any> {
    return getter(params).pipe(
      concatMap(result => {
        if (!result['nextParams'] || !result['nextParams']['pageToken']) {
          return of(result);
        } else {
          return this.batchGet(getter, result['nextParams']).pipe(
            startWith(result)
          );
        }
      })
    );
  }

  /**
   * Gets one page
   * @param { url, http, pageToken, pageNumber }
   * @returns one page
   */
  private getOnePage({ url, http, pageToken, pageNumber }): Observable<any> {
    const regex = /CurrentPage=(\w+)/gi;

    url = url.replace(regex, `CurrentPage=${pageNumber}`);

    return http.get(url).pipe(
      map(data => {
        const result = {
          data: data['data'],
          nextParams: {
            url: url,
            http: http,
            pageToken: data['moreItems'],
            pageNumber: ++pageNumber
          }
        };

        return result;
      })
    );
  }
}
