/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

import * as util from 'libs/es/util/src/lib/util-data';
import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { ignoreElements } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<any> {
    const categories = new Array<FilterItem>();
    let defaultFitting = null;
    // const fittingsMap =
    //   UserConfig.category !== UserConfig.pipesCategory || !UserConfig.category
    //     ? util.categories
    //     : util.pipeCategories;
    let fittingsMap = new Map<string, Property[]>();
    if (
      !UserConfig.category ||
      UserConfig.category !== UserConfig.pipesCategory
    ) {
      fittingsMap = util.categories;
      const fittingsKey = Array.from(fittingsMap.keys());
      defaultFitting = fittingsKey[0];
    } else {
      fittingsMap = util.pipeCategories;
      defaultFitting = UserConfig.category;
    }

    const fittingsKeys = Array.from(fittingsMap.keys());
    fittingsKeys.forEach(key => {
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
    return of({ categories, defaultFitting });
  }
}
