/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable, forkJoin, Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

import * as util from 'libs/es/util/src/lib/util-data';
import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<any> {
    const subject = new Subject<any>();
    const categories = new Array<FilterItem>();
    let defaultFitting = null;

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
        name: ''
      };
      categories.push(category);
    });
    console.log('translate');
    // translate the categories
    categories.forEach(category => {
      this.translateService
        .get(category.id)
        .subscribe(res => (category.name = res));
    });

    const allObs = forkJoin([
      ...categories.map(r => this.translateService.get(r.id))
    ]);
    allObs.subscribe(res => {
      categories.map((element, index) => {
        element.name = res[index];
      });
      subject.next({ categories, defaultFitting });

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
    });

    return subject.asObservable();
  }
}
