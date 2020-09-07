/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, Subject, of, EMPTY } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

import { categories, pipeCategories } from '@hcworkspace/teklamep/elementselector/util';
import { FilterItem, Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { sortObjectsArrayByProperties } from '@hcworkspace/teklamep/shared/utils/helpers';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslocoService) {}

  loadCategories(): Observable<any> {
    let fittingsMap = new Map<string, Property[]>();
    let defaultFitting: string = null;
    if (!UserConfig.Category || UserConfig.Category !== UserConfig.PipesCategory) {
      fittingsMap = categories;
      const fittingsKey = Array.from(fittingsMap.keys());
      defaultFitting = fittingsKey[0];
    } else {
      fittingsMap = pipeCategories;
      defaultFitting = UserConfig.Category;
    }

    const categoriesList = Array.from(fittingsMap.keys());
    return of({ categoriesList, defaultFitting });
  }
}
