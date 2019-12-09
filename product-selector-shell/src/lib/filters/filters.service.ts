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
import { changeCategory } from '../+state/ps-shell.actions';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {
  constructor(private readonly translateService: TranslateService) { }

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
    diameters: Array<Value>,
    selectedCategory: string,
    selectedManufacturers: string[]
  ) {
    diameters.forEach(diameter => {
      switch (true) {
        case (!selectedCategory && !selectedManufacturers): {
          diameter.disabled = false;
          break;
        }
        case (selectedCategory && !selectedManufacturers): {
          diameter.disabled = diameter.dictionary.filter(d => d.category === selectedCategory).length === 0;
          break;
        }
        case (!selectedCategory && selectedManufacturers.length > 0): {
          diameter.disabled = diameter.dictionary.filter(d => selectedManufacturers.includes(d.manufacturer)).length === 0;
          break;
        }
        case (selectedCategory && selectedManufacturers.length > 0): {
          const ar = [];
          selectedManufacturers.forEach((man) => {
            ar.push({ category: selectedCategory, manufacturer: man });
          });

          // TODO: move this in shared
          diameter.disabled = diameter.dictionary.filter((i) => {
            return ar.some((j) => {
              return !Object.keys(j).some((prop) => {
                return i[prop] !== j[prop];
              });
            });
          }).length === 0;
          break;
        }
        default: diameter.disabled = false;
      }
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
