/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, Subject, of, EMPTY } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

import {
  categories,
  pipeCategories
} from '@contentselectorworkspacenew/es/util';
import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { sortObjectsArrayByProperties } from '@contentselectorworkspacenew/shared/utils/helpers';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslocoService) {}

  loadCategories(): Observable<any> {
    let fittingsMap = new Map<string, Property[]>();
    let defaultFitting: string = null;
    if (
      !UserConfig.Category ||
      UserConfig.Category !== UserConfig.PipesCategory
    ) {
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

  translateCategories(rawCategories: Array<string>): Observable<any> {
    let categoriesList = new Array<FilterItem>();
    if (!rawCategories || rawCategories.length === 0) {
      return EMPTY;
    }
    const subject = new Subject<any>();

    this.translateService
      .selectTranslateObject(rawCategories)
      .subscribe((translatedCategories: Array<string>) => {
        const mergedLists = translatedCategories.reduce(
          (result, field, index) => {
            result[rawCategories[index]] = field;
            return result;
          },
          {}
        );

        rawCategories.forEach(categoryKey => {
          const category: FilterItem = {
            id: categoryKey,
            name: mergedLists[categoryKey]
          };
          categoriesList.push(category);
        });

        categoriesList = sortObjectsArrayByProperties(
          categoriesList,
          nameof<FilterItem>('name')
        );
        subject.next(categoriesList);
      });

    return subject.asObservable();
  }
}
