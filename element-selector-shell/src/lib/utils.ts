import {
  Property,
  FilterItem
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Injectable } from '@angular/core';

@Injectable()
export class Utils {
  static categories: Map<string, Property[]> = new Map([
    [
      'Bend',
      [
        { propertyName: 'Type' },
        { propertyName: 'Diameter1Description' },
        { propertyName: 'Diameter2Description' }
      ]
    ],
    [
      'Flowpath',
      [{ propertyName: 'Type' }, { propertyName: 'Diameter1Description' }]
    ],
    [
      'Coupling',
      [
        { propertyName: 'Type' },
        { propertyName: 'Diameter1Description' },
        { propertyName: 'Diameter2Description' }
      ]
    ],
    [
      'Endpiece',
      [{ propertyName: 'Type' }, { propertyName: 'Diameter1Description' }]
    ]
  ]);

  static addFittingsCategories() {
    let categoriesList: FilterItem[] = [];
    const categoriesKeys = Array.from(this.categories.keys());
    categoriesKeys.forEach(key => {
      const category: FilterItem = {
        id: key,
        name: key
      };
      categoriesList.push(category);
    });
    return categoriesList;
  }
}
