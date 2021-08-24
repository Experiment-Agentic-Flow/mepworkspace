/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import { FilterItem } from '@hcworkspace/teklamep/shared/data-access-msds';
import { OpenMode, Discipline, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { RoundShape, ductCategories, pipeCategories } from '@hcworkspace/teklamep/elementselector/util';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor() {}

  loadCategories(discipline: string, currentShape: FilterItem): Observable<any> {
    let categoriesList = null;
    if (UserConfig.OpenMode == OpenMode.ForFlowpaths) {
      const fittingsMap =
        discipline === Discipline.Piping || currentShape.name === RoundShape
          ? pipeCategories
          : ductCategories;
      categoriesList = Array.from(fittingsMap.keys());
    } else {
      categoriesList = util.shapes.get(currentShape.id);
    }

    const defaultFitting = categoriesList[0];
    return of({ categoriesList, defaultFitting });
  }
}
