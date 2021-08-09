/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import { FilterItem } from '@hcworkspace/teklamep/shared/data-access-msds';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor() {}

  loadCategories(discipline: string, currentShape: FilterItem): Observable<any> {
    const shapesList = [...util.shapes.keys()];

    const shape =
      discipline === UserConfig.PipeDiscipline ? shapesList.find((value) => value === 'Round') : currentShape.id;

    const categoriesList = util.shapes.get(shape);
    const defaultFitting = categoriesList[0];
    return of({ categoriesList, defaultFitting });
  }
}
