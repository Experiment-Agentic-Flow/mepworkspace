import {
  Property,
  FilterItem,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Injectable } from '@angular/core';
import { SelectableProperties } from './selectable-properties';
import './array.extend';
import { SelectableItem } from './selectable-item';
import { categories } from './util-data';
import { Observable, of } from 'rxjs';

@Injectable()
export class UtilsService {
  constructor(private service: DataAccessMsdsService) {}

  /**
   * Adds fittings categories
   * @returns
   */
  addFittingsCategories() {
    let categoriesList: FilterItem[] = [];
    const categoriesKeys = Array.from(categories.keys());
    categoriesKeys.forEach(key => {
      const category: FilterItem = {
        id: key,
        name: key
      };
      categoriesList.push(category);
    });

    if (categoriesList.length > 1) {
      categoriesList.sort((x, y) => {
        return x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
          ? 1
          : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
          ? -1
          : 0;
      });
    }

    return categoriesList;
  }

  /**
   * Gets selectable properties
   * @param fitting
   * @param productLine
   * @returns selectable properties
   */
  getSelectableProperties(
    fitting: string,
    productLine: string
  ): Observable<SelectableProperties> {
    let properties = categories.get(fitting);
    let components = [];
    let selectableItems: SelectableProperties = {};

    this.service.getCollectionList(fitting, productLine).subscribe(data => {
      components = data;

      if (components && properties) {
        components.forEach((component: any) => {
          properties.forEach(property => {
            this.populatePropertySet(property, component, selectableItems);
          });
        });

        properties.forEach(prop => {
          selectableItems[prop.propertyName] = Array.from(
            selectableItems[prop.propertyName]
          ).sortSelectableItem();
        });
      }
    });
    return of(selectableItems);
  }

  /**
   * Populates property set getting data from collection
   * @param selectableProperty
   * @param collection
   */
  private populatePropertySet(
    selectableProperty: Property,
    collection: any,
    selectableProperties: SelectableProperties
  ) {
    if (selectableProperty && collection) {
      if (!selectableProperties[selectableProperty.propertyName]) {
        selectableProperties[selectableProperty.propertyName] = new Array<
          SelectableItem
        >();
      }

      const catalogArticle = collection.attributeSets.catalogArticle.data;
      const valueToAdd = this.service.getJsonProperty(
        catalogArticle,
        selectableProperty.propertyName
      );

      const sortingValueToAdd = this.service.getJsonProperty(
        catalogArticle,
        selectableProperty.sortingPropertyName
      );

      if (valueToAdd) {
        selectableProperties[selectableProperty.propertyName].addSelectableItem(
          {
            selectedItemValue: valueToAdd,
            sortingValue: sortingValueToAdd
          }
        );
      }
    }
  }
}
