/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import {
  pumpsCategories,
  pumpCategory,
  valvesCategories
} from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslocoService) { }

  loadCategories(): Observable<Array<string>> {
    const categories =
      UserConfig.category === pumpCategory
        ? pumpsCategories
        : valvesCategories;

    return of(categories);
  }

  translateCategories(rawCategories: Array<string>): Array<FilterItem> {
    const categories = new Array<FilterItem>();
    if (!rawCategories || rawCategories.length === 0) {
      return;
    }

    this.translateService.selectTranslate(rawCategories).subscribe((translatedCategories: Array<string>) => {
      const mergedLists = translatedCategories.reduce((result, field, index) => {
        result[rawCategories[index]] = field;
        return result;
      }, {});

      rawCategories.map(categoryKey => {
        const category: FilterItem = {
          id: categoryKey,
          name: mergedLists[categoryKey]
        };
        categories.push(category);
      });

      categories.sort((x, y) => {
        return x.name.toUpperCase() > y.name.toUpperCase()
          ? 1
          : x.name.toUpperCase() < y.name.toUpperCase()
            ? -1
            : 0;
      });
    });

    return categories;
  }
}
