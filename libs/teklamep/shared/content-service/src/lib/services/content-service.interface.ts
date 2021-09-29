/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Observable } from 'rxjs';
import { EType } from '../enums/eType';
import { Manufacturer } from '../models/manufacturer';
import { Value } from '../set-extend/value.entity';

export interface IContentService {
  getManufacturersAndProductLines(discipline: string, fittings: string[]): Observable<Array<Manufacturer>>;
  getCollectionList(fitting: string, discipline: string, shape: string, productLine: string): Observable<any>;
  getProductById(id: string): Observable<any>;
  getProductLineById(id: string): Observable<any>;
  getManufacturerById(id: string): Observable<any>;
  getJsonProperty(source: any, element: any, type: EType);
}
