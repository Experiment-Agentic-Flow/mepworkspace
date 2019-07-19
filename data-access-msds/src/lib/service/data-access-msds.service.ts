import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProductLine } from '../models/productline';
import { FilterItem } from '../..';
import { of } from 'rxjs';
import { map, reduce, concatMap, startWith } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DataAccessMsdsService {
  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  constructor(private readonly httpClient: HttpClient) {}

  async runQuery(url: string): Promise<any> {
    return await this.httpClient
      .get<any>(url, {
        headers: this.getHttpHeaders()
      })
      .toPromise();
  }

  getHttpHeaders(): HttpHeaders {
    return new HttpHeaders();
  }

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
   * Gets product lines
   * @returns product lines
   */
  async getProductLines(
    discipline: string,
    fitting: string
  ): Promise<Array<ProductLine>> {
    const url =
      'https://dev-mepschemadataservice.mepdevelopment.com/api/v1/ProductLineCollections/list';

    const list: Array<ProductLine> = new Array<ProductLine>();
    const queryResult = await this.runQuery(url);
    if (!queryResult || queryResult.data.length < 1) {
      return list;
    }

    for (const entry of queryResult.data) {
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
   * Gets manufacturers
   * @returns manufacturers
   */
  async getManufacturers(
    discipline: string,
    fitting: string
  ): Promise<Array<FilterItem>> {
    const url =
      'https://dev-mepschemadataservice.mepdevelopment.com/api/v1/ManufacturerCollections/list';
    return await this.readDataFromApi(url);
  }

  private async readDataFromApi(url: string): Promise<Array<FilterItem>> {
    const list: Array<FilterItem> = new Array<FilterItem>();
    const queryResult = await this.runQuery(url);
    if (!queryResult || queryResult.data.length < 1) {
      return list;
    }

    for (const entry of queryResult.data) {
      const itemData = this.getJsonProperty(entry, 'attributeSets.item.data');
      const element: FilterItem = {
        id: this.getJsonProperty(entry, 'id'),
        name: this.getJsonProperty(itemData, 'name')
      };
      list.push(element);
    }

    return list;
  }

  /**
   * Gets data from MS DS
   * @returns collection list
   */
  async getCollectionList(fitting: string, productLine: string): Promise<any> {
    if (fitting && productLine) {
      let f = fitting.toUpperCase();
      let url =
        'https://dev-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?CurrentPage=1&ItemsOnPage=15&Filters=' +
        encodeURIComponent(
          `item.data.category=${f}&&item.data.productLine=${productLine}`
        );
      if (url) {
        this.getdata(url).subscribe(val => console.log(val));
        return this.getdata(url);
      }
    }
    return undefined;
  }

  getdata(url) {
    // And now let's actually put the above functions to use
    return this.batchGet(this.getOnePage, {
      url: url,
      http: this.httpClient,
      pageToken: false,
      pageNumber: 1
    }).pipe(
      // I wanted to get updates after each page, so i used .scan. if
      // You don't want anything until all the batches are done, then
      // .reduce is probably what you want.
      reduce((accumulated, newBatch) => {
        if (accumulated) {
          newBatch['data']['data'] = accumulated['data']['data'].concat(
            newBatch['data']['data']
          );
        }
        return newBatch;
      }),
      // Stripping out the nextParams stuff, since i just need that internally
      map(result => result['data']['data'])
    );
  }

  batchGet(getter, params) {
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
  getOnePage({ url, http, pageToken, pageNumber }) {
    const regex = /CurrentPage=(\w+)/gi;

    url = url.replace(regex, `CurrentPage=${pageNumber}`);

    //const url = 'someUrl/' + pageToken;
    return http.get(url).pipe(
      // .map(res => res.json())
      map(data => {
        const result = {
          data: data,
          nextParams: {
            url: url,
            http: http,
            pageToken: data['moreItems'],
            pageNumber: ++pageNumber
          }
        };
        // if (data['moreItems']) {
        //   // The presence of this nextParams value tells
        //   // batchGet that it should continue, and how
        //   result.nextParams = {
        //       pageToken: data['moreItems']
        //   }
        // }
        return result;
      })
    );
  }
}
