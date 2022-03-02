/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import './array.extend'; // Global declared extension cannot be used without this import
import { SelectableProperties } from './selectable-properties';
import { SelectableItem } from './selectable-item';
import { MeasureUnit } from './measure-unit';
import {
  RoundShape,
  pipeCategories,
  ductCategories,
  shapesFittings,
  pipeFittingsProductClasses,
  pipeProductClasses,
} from './util-data';
import { Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { Discipline, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { map } from 'rxjs/operators';
import { ContentService, EType } from '@hcworkspace/teklamep/shared/content-service';

@Injectable()
export class UtilsService {
  private readonly noPropValue = '-';
  private readonly measureUnitRegExMap: Map<MeasureUnit, RegExp> = new Map<MeasureUnit, RegExp>([
    [MeasureUnit.DN, /^(?<![wd])DN[0-9]+$/im],
    [MeasureUnit.mm, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+MM$/im],
    [MeasureUnit.inch, /^(?<![wd])[0-9]([0-9])?(([" "][0-9])?([\/][0-9])?)+''$/im],
    [MeasureUnit.m, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+M[^M]*$/im],
  ]);

  private readonly openModeToProductClasses: Map<string, string[]> = new Map([
    [OpenMode.ForFittings, pipeFittingsProductClasses],
    [OpenMode.ForFlowpaths, pipeProductClasses],
  ]);

  constructor(private readonly contentService: ContentService) {}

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
    const categories = Discipline.Piping === discipline || shape === RoundShape ? pipeCategories : ductCategories;
    const fittingCategories = shapesFittings.get(shape);
    const properties = categories.get(fitting)
      ? categories.get(fitting)
      : fittingCategories.get(fitting)
      ? fittingCategories.get(fitting)
      : fittingCategories[0];
    let components = [];
    const selectableItems: SelectableProperties = {};
    return !productLine || !fitting
      ? of({ components, selectableItems: {} })
      : this.contentService.getCollectionList(fitting, discipline, shape, productLine).pipe(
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
    const productClass = editComponent.product.class.toLowerCase();
    return this.openModeToProductClasses.get(UserConfig.OpenMode)?.includes(productClass)
      ? of(editComponent)
      : of(null);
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

    const catalogArticle = collection.contributors.find((item) => item.provider === 'stabi').data.templateAttributes;
    const valueToAdd = this.contentService.getJsonProperty(
      catalogArticle,
      selectableProperty.propertyName,
      EType.String
    );

    let sortingValueToAdd = this.contentService.getJsonProperty(
      catalogArticle,
      selectableProperty.sortingPropertyName,
      EType.String
    );

    if (sortingValueToAdd === this.noPropValue) {
      sortingValueToAdd = this.contentService.getJsonProperty(
        catalogArticle,
        selectableProperty.flexiblePropertyName,
        EType.String
      );
    }

    sortingValueToAdd = sortingValueToAdd === this.noPropValue ? undefined : sortingValueToAdd;

    if (valueToAdd !== this.noPropValue) {
      let measureUnitToAdd = this.determineMeasureUnit(valueToAdd);
      let displayValue = valueToAdd.replace(/DN/im, 'DN ');
      displayValue = displayValue.replace(/''/im, ' in');

      if (!isNaN(valueToAdd) && selectableProperty.propertyName.includes('diameter')) {
        displayValue += ' mm';
        measureUnitToAdd = MeasureUnit.mm;
      }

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
