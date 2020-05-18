/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { of, Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

import {
  FilterItem,
  Manufacturer,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import {
  pumpsSubcategories,
  pumpBaseCategory,
  valvesSubcategories
} from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  findArrayInAnotherArray,
  sortObjectsArrayByProperties
} from '@contentselectorworkspacenew/shared/utils/helpers';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';
import * as _ from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslocoService) {}

  loadCategories(): Observable<Array<string>> {
    const categories =
      UserConfig.Category === pumpBaseCategory
        ? pumpsSubcategories
        : valvesSubcategories;

    return of(categories);
  }

  setDisableManufacturers(
    manufacturers: Manufacturer[],
    selectedCategory: string
  ) {
    const manufacturersUpdate = _.cloneDeep(manufacturers);
    manufacturersUpdate.forEach(manufacturer => {
      if (manufacturer && manufacturer.categories) {
        manufacturer.disabled =
          !!selectedCategory && !manufacturer.categories.has(selectedCategory);
      }
    });
    return of(manufacturersUpdate);
  }

  setDisableDiameters(
    diameters: Array<Value>,
    selectedCategory: string,
    selectedManufacturers: string[]
  ) {
    const diametersUpdate = _.cloneDeep(diameters);
    diametersUpdate.forEach(diameter => {
      switch (true) {
        case !selectedCategory && !selectedManufacturers: {
          diameter.disabled = false;
          break;
        }
        case selectedCategory &&
          selectedManufacturers &&
          selectedManufacturers.length === 0: {
          diameter.disabled =
            diameter.dictionary.filter(d => d.category === selectedCategory)
              .length === 0;
          break;
        }
        case !selectedCategory && selectedManufacturers.length > 0: {
          diameter.disabled =
            diameter.dictionary.filter(d =>
              selectedManufacturers.includes(d.manufacturer)
            ).length === 0;
          break;
        }
        case selectedCategory && selectedManufacturers.length > 0: {
          const propertiesArray = [];
          selectedManufacturers.forEach(manufacturer => {
            propertiesArray.push({ category: selectedCategory, manufacturer });
          });

          diameter.disabled =
            findArrayInAnotherArray(diameter.dictionary, propertiesArray)
              .length === 0;
          break;
        }
        default:
          diameter.disabled = false;
      }
    });
    return of(diametersUpdate);
  }

  translateCategories(rawCategories: Array<string>): Array<FilterItem> {
    const categories = new Array<FilterItem>();
    if (!rawCategories || rawCategories.length === 0) {
      return [];
    }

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
          categories.push(category);
        });
        sortObjectsArrayByProperties(categories, nameof<FilterItem>('name'));
      });

    return categories;
  }
}
