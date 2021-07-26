/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import {
  pipeFittingsCategories,
  pipeCategories,
  ductFittingsCategories,
  ductCategories,
} from '@hcworkspace/teklamep/elementselector/util';
import { Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';


@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor() {}

  loadCategories(discipline: string): Observable<any> {
    let fittingsMap = new Map<string, Property[]>();

    if (
      !UserConfig.Category ||
      (UserConfig.Category !== UserConfig.PipesCategory && UserConfig.Category !== UserConfig.DuctsCategory)
    ) {
      fittingsMap = discipline === UserConfig.PipeDiscipline ? pipeFittingsCategories : ductFittingsCategories;
    } else {
      fittingsMap = discipline === UserConfig.PipeDiscipline ? pipeCategories : ductCategories;
    }
    const categoriesList = Array.from(fittingsMap.keys());
    const defaultFitting = categoriesList[0];
    return of({ categoriesList, defaultFitting });
  }
}
