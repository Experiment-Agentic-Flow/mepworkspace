/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import { FilterItem } from '@hcworkspace/teklamep/shared/data-access-msds';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ductCategories, pipeCategories } from '@hcworkspace/teklamep/elementselector/util';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor() {}

  loadCategories(discipline: string, currentShape: FilterItem): Observable<any> {
    let shape = null;
    let fittingsMap;
    if (!UserConfig.Category || UserConfig.Category !== UserConfig.PipesCategory) {
      shape = currentShape.id;
    } else {
      fittingsMap = discipline === UserConfig.PipeDiscipline ? pipeCategories : ductCategories;
    }
    const categoriesList = shape ? util.shapes.get(shape) : Array.from(fittingsMap.keys());
    const defaultFitting = categoriesList[0];
    return of({ categoriesList, defaultFitting });
  }
}
