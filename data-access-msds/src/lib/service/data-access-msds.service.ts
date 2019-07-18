import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProductLine } from '../models/productline';
import { FilterItem } from '../..';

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
        'https://dev-mepschemadataservice.mepdevelopment.com/api/v1/ComponentCollections/list?Filters=' +
        encodeURIComponent(
          `item.data.category=${f}&&item.data.productLine=${productLine}`
        );
      if (url) {
        return await this.runQuery(url);
      }
    }
    return undefined;
  }
}
