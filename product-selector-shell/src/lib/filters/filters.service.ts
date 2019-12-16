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
      UserConfig.category === pumpCategory ? pumpsCategories : valvesCategories;

    return of(categories);
  }

  setDisableManufacturers(
    manufacturers: Manufacturer[],
    selectedCategory: string
  ) {
    manufacturers.forEach(manufacturer => {
      if (manufacturer && manufacturer.categories) {
        manufacturer.disabled =
          !!selectedCategory && !manufacturer.categories.has(selectedCategory);
      }
    });
    return of(manufacturers);
  }

  setDisableDiameters(
    diameters: Array<Value>,
    selectedCategory: string,
    selectedManufacturers: string[]
  ) {
    diameters.forEach(diameter => {
      switch (true) {
        case !selectedCategory && !selectedManufacturers: {
          diameter.disabled = false;
          break;
        }
        case selectedCategory && !!selectedManufacturers: {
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
          const ar = [];
          selectedManufacturers.forEach(man => {
            ar.push({ category: selectedCategory, manufacturer: man });
          });

          // TODO: move this in shared
          diameter.disabled =
            diameter.dictionary.filter(i => {
              return ar.some(j => {
                return !Object.keys(j).some(prop => {
                  return i[prop] !== j[prop];
                });
              });
            }).length === 0;
          break;
        }
        default:
          diameter.disabled = false;
      }
    });
    return of(diameters);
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
