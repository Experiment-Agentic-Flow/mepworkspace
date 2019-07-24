import {
  Property,
  FilterItem,
  DataAccessMsdsService,
  SelectableItem
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Injectable } from '@angular/core';
import { SelectableProperties } from './selectable-properties';
import './array.extend';
import { categories } from '@contentselectorworkspacenew/es/util';

@Injectable()
export class UtilsService {
  constructor(private service: DataAccessMsdsService) {}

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
    return categoriesList;
  }

  //TODO : return SelectableProperty[] when getCollectionList returns an Observable
  async getSelectableProperties(
    fitting: string,
    productLine: string
  ): Promise<SelectableProperties> {
    alert(fitting);
    alert(productLine);
    let properties = categories.get(fitting);
    let components = await this.service.getCollectionList(fitting, productLine);

    if (components && properties) {
      let selectbaleItems: SelectableProperties = {};
      components.data.forEach((component: any) => {
        properties.forEach(property => {
          this.populatePropertySet(property, component, selectbaleItems);
        });
      });

      properties.forEach(property => {
        selectbaleItems[property.propertyName] = selectbaleItems[
          property.propertyName
        ].sortSelectableItem();
      });

      return selectbaleItems;
    }
    return {};
  }

  getCategories(Key: string) {
    return categories[Key];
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
