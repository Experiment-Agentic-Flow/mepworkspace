import {
  Property,
  FilterItem,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Injectable } from '@angular/core';
import {
  SelectablePropertyArray,
  SelectablePropertySet
} from './selectable-property';

@Injectable()
export class UtilsService {
  constructor(private service: DataAccessMsdsService) {}

  categories: Map<string, Property[]> = new Map([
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

  addFittingsCategories() {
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

  //TODO : return SelectableProperty[] when getCollectionList returns an Observable
  getSelectableProperties(
    fitting: string,
    productLine: string
  ): SelectablePropertyArray {
    let properties = this.categories.get(fitting);
    let components = [];
    let newSelectableItems: SelectablePropertyArray = {};
    this.service.getCollectionList(fitting, productLine).subscribe(data => {
      console.log(data);
      components = data;

      if (components && properties) {
        let selectbaleItems: SelectablePropertySet = {};
        components.forEach((component: any) => {
          properties.forEach(property => {
            this.populatePropertySet(property, component, selectbaleItems);
          });
        });

        properties.forEach(prop => {
          newSelectableItems[prop.propertyName] = Array.from(
            selectbaleItems[prop.propertyName]
          );
        });
      }
    });
    return newSelectableItems;
  }

  /**
   * Populates property set getting data from collection
   * @param selectableProperty
   * @param collection
   */
  private populatePropertySet(
    selectableProperty: Property,
    collection: any,
    selectableProperties: SelectablePropertySet
  ) {
    if (selectableProperty && collection) {
      if (!selectableProperties[selectableProperty.propertyName]) {
        selectableProperties[selectableProperty.propertyName] = new Set();
      }

      const catalogArticle = collection.attributeSets.catalogArticle.data;
      const valueToAdd = this.service.getJsonProperty(
        catalogArticle,
        selectableProperty.propertyName
      );

      if (valueToAdd) {
        selectableProperties[selectableProperty.propertyName].add({
          selectedItemValue: valueToAdd
        });
      }
    }
  }
}
