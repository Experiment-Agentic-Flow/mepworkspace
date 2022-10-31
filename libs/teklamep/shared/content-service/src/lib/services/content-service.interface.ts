/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Observable } from 'rxjs';
import { EType } from '../enums/eType';
import { Manufacturer } from '../models/manufacturer';

export interface IContentService {
  getManufacturersAndProductLines(discipline: string, fitting: string, shape:string, isBatchChanges:boolean): Observable<Array<Manufacturer>>;
  getCollectionList(fitting: string, discipline: string, shape: string, productLine: string, isBatchChanges:boolean): Observable<any>;
  getProductById(id: string): Observable<any>;
  getProductLineById(id: string): Observable<any>;
  getManufacturerById(id: string): Observable<any>;
  getJsonProperty(source: any, element: any, type: EType);
}
