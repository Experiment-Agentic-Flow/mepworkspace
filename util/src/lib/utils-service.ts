/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/internal/operators/map';

import { SelectableProperties } from './selectable-properties';
import './array.extend';
import { SelectableItem } from './selectable-item';
import { MeasureUnit } from './measure-unit';
import { categories, pipeCategories } from './util-data';
import {
  Property,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';

@Injectable()
export class UtilsService {
  private readonly noPropValue = '-';
  private readonly measureUnitRegExMap: Map<MeasureUnit, RegExp> = new Map<
    MeasureUnit,
    RegExp
  >([
    [MeasureUnit.DN, /^(?<![wd])DN[0-9]+/im],
    [MeasureUnit.mm, /^(?<![wd])[0-9](([,|.][0-9])?)+MM/im],
    [
      MeasureUnit.inch,
      /^(?<![wd])[0-9]([0-9])?(([" "][0-9])?([\/][0-9])?)+''/im
    ],
    [MeasureUnit.m, /^(?<![wd])[0-9](([,|.][0-9])?)+M[^M]*$/im]
  ]);

  constructor(private readonly service: DataAccessMsdsService) {}

  /**
   * Gets selectable properties
   * @param fitting id
   * @param productLine id
   * @returns selectable properties
   */
  getSelectableProperties(
    fitting: string,
    productLine: string
  ): Observable<{ components: any[]; selectableItems: SelectableProperties }> {
    const properties = pipeCategories.get(fitting)
      ? pipeCategories.get(fitting)
      : categories.get(fitting)
      ? categories.get(fitting)
      : categories[0];
    let components = [];
    let selectableItems: SelectableProperties = {};

    return !productLine || !fitting
      ? of({ components, selectableItems: {} })
      : this.service.getCollectionList(fitting, productLine).pipe(
          map(data => {
            components = data;

            if (
              components &&
              components.length > 0 &&
              properties &&
              properties.length > 0
            ) {
              components.forEach((component: any) => {
                properties.forEach(property => {
                  selectableItems = this.populatePropertySet(
                    property,
                    component,
                    selectableItems
                  );
                });
              });

              properties.forEach(prop => {
                selectableItems[prop.propertyName] = Array.from(
                  selectableItems[prop.propertyName]
                ).sortSelectableItem();
              });
            }

            return { selectableItems, components };
          })
        );
  }

  /**
   * Populates property set getting data from collection
   * @param selectableProperty :Property
   * @param collection :any
   * @returns pupulated property set
   */
  populatePropertySet(
    selectableProperty: Property,
    collection: any,
    currentSelectableProperties: SelectableProperties
  ): SelectableProperties {
    const selectableProperties = currentSelectableProperties;
    if (!selectableProperty || !collection) {
      return selectableProperties;
    }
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

    let sortingValueToAdd = this.service.getJsonProperty(
      catalogArticle,
      selectableProperty.sortingPropertyName
    );

    if (sortingValueToAdd === this.noPropValue) {
      sortingValueToAdd = this.service.getJsonProperty(
        catalogArticle,
        selectableProperty.flexiblePropertyName
      );
    }

    sortingValueToAdd =
      sortingValueToAdd === this.noPropValue ? undefined : sortingValueToAdd;

    if (valueToAdd !== this.noPropValue) {
      const measureUnitToAdd = this.determineMeasureUnit(valueToAdd);
      let displayValue = valueToAdd.replace(/DN/im, 'DN ');
      displayValue = displayValue.replace(/''/im, ' in');
      selectableProperties[selectableProperty.propertyName].addSelectableItem({
        value: valueToAdd,
        displayValue,
        measureUnit: measureUnitToAdd,
        sortingValue: sortingValueToAdd,
        disabled: false,
        softSelected: false
      });
    }

    return selectableProperties;
  }

  /**
   * Determines measure unit
   * @param value:string
   * @returns measure unit
   */
  private determineMeasureUnit(value: string): MeasureUnit {
    let measureUnit = MeasureUnit.none;
    for (const key of Array.from(this.measureUnitRegExMap.keys())) {
      if (value.match(this.measureUnitRegExMap.get(key))) {
        measureUnit = key;
      }
    }
    return measureUnit;
  }
}
