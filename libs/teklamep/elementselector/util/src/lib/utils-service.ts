/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of, EMPTY, forkJoin } from 'rxjs';
import './array.extend'; // Global declared extension cannot be used without this import
import { SelectableProperties } from './selectable-properties';
import { SelectableItem } from './selectable-item';
import { MeasureUnit } from './measure-unit';
import {
  pipeCategories,
  pipeFittingsCategories,
  ductCategories,
  ductFittingsCategories,
  ductRectangularRoundFittingsCategories,
  ductRoundRectangularFittingsCategories,
  RectangularRoundShape,
  RoundRectangularShape,
  RoundShape,
  RectangularShape,
} from './util-data';
import { Property, DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { map } from 'rxjs/operators';

@Injectable()
export class UtilsService {
  private readonly noPropValue = '-';
  private readonly measureUnitRegExMap: Map<MeasureUnit, RegExp> = new Map<MeasureUnit, RegExp>([
    [MeasureUnit.DN, /^(?<![wd])DN[0-9]+$/im],
    [MeasureUnit.mm, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+MM$/im],
    [MeasureUnit.inch, /^(?<![wd])[0-9]([0-9])?(([" "][0-9])?([\/][0-9])?)+''$/im],
    [MeasureUnit.m, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+M[^M]*$/im],
  ]);

  constructor(private readonly service: DataAccessMsdsService) {}

  /**
   * Gets selectable properties
   * @param fitting id
   * @param productLine id
   * @returns selectable properties
   */
  getSelectableProperties(
    discipline: string,
    shape: string,
    fitting: string,
    productLine: string
  ): Observable<{ components: any[]; selectableItems: SelectableProperties }> {
    const categories = UserConfig.PipeDiscipline === discipline ? pipeCategories : ductCategories;
    let fittingCategories;
    if (RoundShape === shape) {
      fittingCategories = pipeFittingsCategories;
    }
    if (RectangularShape === shape) {
      fittingCategories = ductFittingsCategories;
    }
    if (RectangularRoundShape === shape) {
      fittingCategories = ductRectangularRoundFittingsCategories;
    }
    if (RoundRectangularShape === shape) {
      fittingCategories = ductRoundRectangularFittingsCategories;
    }
    const properties = categories.get(fitting)
      ? categories.get(fitting)
      : fittingCategories.get(fitting)
      ? fittingCategories.get(fitting)
      : fittingCategories[0];
    let components = [];
    const selectableItems: SelectableProperties = {};

    return !productLine || !fitting
      ? of({ components, selectableItems: {} })
      : this.service.getCollectionList(fitting, productLine).pipe(
          map((data) => {
            components = data;

            if (components && components.length > 0 && properties && properties.length > 0) {
              components.forEach((component: any) => {
                properties.forEach((property) => {
                  if (!selectableItems[property.propertyName]) {
                    selectableItems[property.propertyName] = new Array<SelectableItem>();
                  }
                  selectableItems[property.propertyName].addSelectableItem(
                    this.populatePropertySet(property, component)
                  );
                });
              });

              properties.forEach((prop) => {
                selectableItems[prop.propertyName] = Array.from(
                  selectableItems[prop.propertyName]
                ).sortSelectableItem();
              });
            }

            return { selectableItems, components };
          })
        );
  }

  getValidEditComponent(editComponent: any): Observable<any> {
    if (!editComponent) {
      return EMPTY;
    }
    return forkJoin([
      // we need to check both manufacturer and productline, therefore forkJoin is needed
      this.service.getManufacturerById(editComponent.attributeSets.item.data.manufacturer),
      this.service.getProductLineById(editComponent.attributeSets.item.data.productLine),
    ]).pipe(
      map(([manufacturer, productLine]) => {
        if (!manufacturer || !productLine) {
          // one or both requests failed, edit component is invalid
          return null;
        }
        let fittingsMap: Map<string, Property[]>;
        // getting the right fittings map
        if (!UserConfig.Category || UserConfig.Category !== UserConfig.PipesCategory) {
          fittingsMap = pipeFittingsCategories;
        } else {
          fittingsMap = pipeCategories;
        }
        const fittingsKey = Array.from(fittingsMap.keys());
        const editCategory = editComponent.attributeSets.item.data.category.toLowerCase();
        const foundEditCategory = !!fittingsKey.find((fitting) => fitting === editCategory);
        // if category is wrong edit component will be invalid
        return foundEditCategory ? editComponent : null;
      })
    );
  }

  /**
   * Populates property set getting data from collection
   * @param selectableProperty :Property
   * @param collection :any
   * @returns pupulated property set
   */
  populatePropertySet(selectableProperty: Property, collection: any): SelectableItem {
    const propertySet = new SelectableItem();

    if (!selectableProperty || !collection) {
      return propertySet;
    }

    const catalogArticle = collection.attributeSets.catalogArticle.data;
    const valueToAdd = this.service.getJsonProperty(catalogArticle, selectableProperty.propertyName);

    let sortingValueToAdd = this.service.getJsonProperty(catalogArticle, selectableProperty.sortingPropertyName);

    if (sortingValueToAdd === this.noPropValue) {
      sortingValueToAdd = this.service.getJsonProperty(catalogArticle, selectableProperty.flexiblePropertyName);
    }

    sortingValueToAdd = sortingValueToAdd === this.noPropValue ? undefined : sortingValueToAdd;

    if (valueToAdd !== this.noPropValue) {
      const measureUnitToAdd = this.determineMeasureUnit(valueToAdd);
      let displayValue = valueToAdd.replace(/DN/im, 'DN ');
      displayValue = displayValue.replace(/''/im, ' in');
      return {
        value: valueToAdd,
        displayValue,
        measureUnit: measureUnitToAdd,
        sortingValue: sortingValueToAdd,
        disabled: false,
        softSelected: false,
      };
    }

    return propertySet;
  }

  /**
   * Determines measure unit
   * @param value:string
   * @returns measure unit
   */
  private determineMeasureUnit(value: string): MeasureUnit {
    for (const key of Array.from(this.measureUnitRegExMap.keys())) {
      if (value.match(this.measureUnitRegExMap.get(key))) {
        return key;
      }
    }
    return MeasureUnit.none;
  }
}
