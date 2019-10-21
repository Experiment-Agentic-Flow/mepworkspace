/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { TranslateService } from '@ngx-translate/core';
import {
  pumpsCategories,
  pumpDefaultCategory,
  valvesCategories
} from 'libs/ps/util/src/lib/util-data';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<Array<string>> {
    const categories =
      UserConfig.category === pumpDefaultCategory
        ? pumpsCategories
        : valvesCategories;

    return of(categories);
  }

  translateCategories(rawCategories: Array<string>): Array<FilterItem> {
    const categories = new Array<FilterItem>();
    if (!rawCategories || rawCategories.length === 0) {
      return;
    }

    this.translateService.get(rawCategories).subscribe(translatedCategories => {
      rawCategories.map(categoryKey => {
        const category: FilterItem = {
          id: categoryKey,
          name: translatedCategories[categoryKey]
        };
        categories.push(category);
      });

      categories.sort((x, y) => {
        return x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
          ? 1
          : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
          ? -1
          : 0;
      });
    });

    return categories;
  }
}
