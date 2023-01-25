/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Observable } from 'rxjs';
import { EType } from '../enums/eType';
import { Manufacturer } from '../models/manufacturer';

export interface IContentService {
  getManufacturersAndProductLines(discipline: string, fittings: string[], shape:string): Observable<Array<Manufacturer>>;
  getCollectionList(fitting: string, discipline: string, stabiCatgeory: string, productLine: string): Observable<any>;
  getProductById(id: string): Observable<any>;
  getProductLineById(id: string): Observable<any>;
  getManufacturerById(id: string): Observable<any>;
  getJsonProperty(source: any, element: any, type: EType);
}
