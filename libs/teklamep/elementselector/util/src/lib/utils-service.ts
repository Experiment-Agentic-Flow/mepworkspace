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
  getShape,
  RoundShape,
  pipeCategories,
  pipeFittingsCategories,
  ductCategories,
  shapesFittings,
  pipeFittingsProductClasses,
  pipeProductClasses,
} from './util-data';
import { Property, DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import { Discipline, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { map } from 'rxjs/operators';
import { ContentService, EType, IContentService } from '@hcworkspace/teklamep/shared/content-service';

@Injectable()
export class UtilsService {
  private service: IContentService;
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

  constructor(private readonly msdsService: DataAccessMsdsService, private readonly contentService: ContentService) {
    this.service = UserConfig.UseTopazV3 ? contentService : msdsService;
  }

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
    this.service = UserConfig.UseTopazV3 ? this.contentService : this.msdsService;
    return !productLine || !fitting
      ? of({ components, selectableItems: {} })
      : this.service.getCollectionList(fitting, discipline, shape, productLine).pipe(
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

  getValidEditComponentTopazV3(editComponent: any): Observable<any> {
    const productClass = editComponent.product.class.toLowerCase();
    return this.openModeToProductClasses.get(UserConfig.OpenMode)?.includes(productClass)
      ? of(editComponent)
      : of(null);
  }

  getValidEditComponent(editComponent: any): Observable<any> {
    this.service = this.msdsService;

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

        // check the the discipline and category of the edit element
        const editDiscipline = productLine.attributeSets.item.data.description;
        const editCategory = editComponent.attributeSets.item.data.category.toLowerCase();
        const isFlowpath = OpenMode.ForFlowpaths === UserConfig.OpenMode;

        // getting the right categories map
        let categoriessMap: Map<string, Property[]>;
        if (editDiscipline === Discipline.Piping) {
          categoriessMap = isFlowpath ? pipeCategories : pipeFittingsCategories;
        } else {
          if (isFlowpath) {
            categoriessMap = ductCategories;
          } else {
            const shape = getShape(editDiscipline, editCategory);
            categoriessMap = shapesFittings.get(shape.id);
          }
        }

        const fittingsKey = Array.from(categoriessMap.keys());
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

    const catalogArticle = UserConfig.UseTopazV3
      ? collection.contributors.find((item) => item.provider === 'stabi').data.templateAttributes
      : collection.attributeSets.catalogArticle.data;
    const valueToAdd = this.service.getJsonProperty(catalogArticle, selectableProperty.propertyName, EType.String);

    let sortingValueToAdd = this.service.getJsonProperty(
      catalogArticle,
      selectableProperty.sortingPropertyName,
      EType.String
    );

    if (sortingValueToAdd === this.noPropValue) {
      sortingValueToAdd = this.service.getJsonProperty(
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
