/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

import {
  FilterItem,
  Manufacturer,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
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
  constructor(private readonly translateService: TranslateService) {}

  loadCategories(): Observable<Array<string>> {
    const categories =
      UserConfig.category === pumpCategory ? pumpsCategories : valvesCategories;

    return of(categories);
  }

  disableManufacturers(
    manufacturers: Manufacturer[],
    selectedCategory: string
  ) {
    manufacturers.forEach(manufacturer => {
      this.setDisableManufacturerProperty(manufacturer, selectedCategory);
    });
    return of(manufacturers);
  }

  setDisableManufacturerProperty(
    manufacturer: Manufacturer,
    selectedCategory: string
  ) {
    if (manufacturer && manufacturer.categories) {
      manufacturer.disabled =
        !!selectedCategory && !manufacturer.categories.has(selectedCategory);
    }
  }

  setDisableDiameters(
    diameters: Set<Value>,
    selectedCategory: string,
    selectedManufacturers: string[]
  ) {
    diameters.forEach(diameter => {
      if (!!selectedManufacturers && !!selectedCategory) {
        //   diameter.disabled = !selectedManufacturers.every(selManufacturer =>
        //     diameter.dictionary[diameter.value].has(
        //     )
        //   );
        // }
        // if (!!selectedCategory && !diameter.disabled) {
        //   diameter.disabled = !diameter.dictionary[diameter.value].some(
        //     property => property.category === selectedCategory
        //   );
      }
      // if (!!selectedManufacturers) {
      //   diameter.disabled = !selectedManufacturers.every(selManufacturer =>
      //     diameter.manufacturers.has(selManufacturer)
      //   );
      // }
      // if (!!selectedCategory && !diameter.disabled) {
      //   diameter.disabled = !diameter.categories.has(selectedCategory);
      // }
    });
    return of(diameters);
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
