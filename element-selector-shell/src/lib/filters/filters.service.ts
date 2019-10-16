/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, forkJoin, Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

import {
  categories,
  pipeCategories
} from '@contentselectorworkspacenew/es/util';
import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<any> {
    const subject = new Subject<any>();
    const categoriesList = new Array<FilterItem>();
    let defaultFitting = null;

    let fittingsMap = new Map<string, Property[]>();
    if (
      !UserConfig.category ||
      UserConfig.category !== UserConfig.pipesCategory
    ) {
      fittingsMap = categories;
      const fittingsKey = Array.from(fittingsMap.keys());
      defaultFitting = fittingsKey[0];
    } else {
      fittingsMap = pipeCategories;
      defaultFitting = UserConfig.category;
    }

    const fittingsKeys = Array.from(fittingsMap.keys());
    fittingsKeys.forEach(key => {
      const category: FilterItem = {
        id: key,
        name: ''
      };
      categoriesList.push(category);
    });

    const allObs = forkJoin([
      ...categoriesList.map(r => this.translateService.get(r.id))
    ]);
    allObs.subscribe(res => {
      categoriesList.map((element, index) => {
        element.name = res[index];
      });

      // sort the categories
      if (categoriesList.length > 1) {
        categoriesList.sort((x, y) => {
          return x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
            ? 1
            : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
            ? -1
            : 0;
        });
      }
      subject.next({ categoriesList, defaultFitting });
    });

    return subject.asObservable();
  }
}
