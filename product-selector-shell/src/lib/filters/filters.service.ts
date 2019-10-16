/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { valvesCategories } from '@contentselectorworkspacenew/ps/util';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<Array<FilterItem>> {
    const categories = new Array<FilterItem>();
    const rawCategories = valvesCategories;

    rawCategories.forEach(key => {
      const category: FilterItem = {
        id: key,
        name: key
      };
      categories.push(category);
    });

    // translate the categories
    categories.forEach(category => {
      this.translateService
        .get(category.name)
        .subscribe((res: string) => (category.name = res));
    });

    // sort the categories
    if (categories.length > 1) {
      categories.sort((x, y) => {
        return x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
          ? 1
          : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
          ? -1
          : 0;
      });
    }
    return of(categories);
  }
}
