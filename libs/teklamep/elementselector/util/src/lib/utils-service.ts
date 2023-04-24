/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { forkJoin, Observable, of } from 'rxjs';
import './array.extend'; // Global declared extension cannot be used without this import
import { SelectableProperties } from './selectable-properties';
import { SelectableItem } from './selectable-item';
import { MeasureUnit } from './measure-unit';
import { ContentService, EType, Property, Dimension, FilterItem } from '@hcworkspace/teklamep/shared/content-service';
import { map, switchMap } from 'rxjs/operators';
import {
  Discipline,
  ductName,
  ductRectRoundStabiCategories,
  ductRoundName,
  ductRoundRectStabiCategories,
  RectangularRoundShape,
  RoundRectangularShape,
  RoundShape,
  shapesStabiCatgoeriesDucts,
  shapesStabiCatgoeriesPiping,
  unspecifiedCategoriesMap,
} from './util-data';

@Injectable()
export class UtilsService {
  private readonly noPropValue = '-';
  private readonly measureUnitRegExMap: Map<MeasureUnit, RegExp> = new Map<MeasureUnit, RegExp>([
    [MeasureUnit.DN, /^(?<![wd])DN[0-9]+$/im],
    [MeasureUnit.mm, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+MM$/im],
    [MeasureUnit.inch, /^(?<![wd])[0-9]([0-9])?(([" "][0-9])?([\/][0-9])?)+''$/im],
    [MeasureUnit.m, /^(?<![wd])[0-9]+(([,|.][0-9]+)?)+M[^M]*$/im],
  ]);

  readonly unspecifiedPLS = 'unspecified';

  unspecifiedPlsConnectionTypes: Record<string, number> = {};
  unspecifiedPlsCategoryData: Record<string, any>[] = [];
  unspecifiedOpeningValuesKeys: string[] = [];
  stabiCategory: string;
  isGenericElement = false;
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
    productLine: string,
    fittingsMap: Map<string, Property[]>
  ): Observable<{ components: any[]; selectableItems: SelectableProperties }> {
    this.isGenericElement = false;
    let components = [];

     if(fittingsMap === undefined || !productLine || !fitting) {
      return of({ components, selectableItems: {} })
     }
     
    let mapKey = [...fittingsMap.keys()].find((key) => fitting.toLocaleLowerCase() === key.toLocaleLowerCase());
    const properties = fittingsMap.get(mapKey);

    if (
      fitting.toLocaleLowerCase().includes(ductName.toLocaleLowerCase()) &&
      shape.toLocaleLowerCase() === RoundShape.toLocaleLowerCase()
    ) {
      fitting = productLine.toLocaleLowerCase().includes(this.unspecifiedPLS) ? ductName : ductRoundName;
    }

    this.stabiCategory =
      discipline === Discipline.Piping
        ? shapesStabiCatgoeriesPiping.get(shape)?.get(fitting.toLocaleLowerCase())
        : shapesStabiCatgoeriesDucts.get(shape)?.get(fitting.toLocaleLowerCase());

    return this.contentService.getCollectionList(fitting, discipline, this.stabiCategory, productLine).pipe(
      switchMap((data) => {
        if (!data || !data.length || !properties || !properties.length) {
          return of({ selectableItems: {}, components });
        }
        components = data;
        this.isGenericElement = components[0].openings?.ends && components[0].openings.ends[0]?.isUserSpecified;
        return this.isGenericElement
          ? this.mapUnspecifiedComponents(properties, components, shape, mapKey)
          : this.mapManufacturerComponents(properties, components);
      })
    );
  }

  getUnspecifiedPlsConnectionTypes() {
    return { ...this.unspecifiedPlsConnectionTypes };
  }
  getUnspecifiedPlsCategoryData() {
    return this.unspecifiedPlsCategoryData;
  }
  getUnspecifiedOpeningValuesKeys() {
    return this.unspecifiedOpeningValuesKeys;
  }
  getStabiCategory() {
    return this.stabiCategory;
  }

  getIsElementGeneric() {
    return this.isGenericElement;
  }

  /**
   * Set correct shape based on edit component
   * @param editComponent :any
   * @returns shape filter item
   */
  getCorrectShapeBasedOnEditComponent(editComponent: any): FilterItem {
    let category = this.contentService
      .getComponentContributors(editComponent, 'stabi')
      ?.data?.templateAttributes?.category?.toUpperCase();

    if ([...ductRectRoundStabiCategories].find(([key, value]) => value === category)?.length > 0) {
      return {
        name: RectangularRoundShape,
        id: RectangularRoundShape,
      };
    }
    if ([...ductRoundRectStabiCategories].find(([key, value]) => value === category)?.length > 0) {
      return {
        name: RoundRectangularShape,
        id: RoundRectangularShape,
      };
    }
    return {
      name: editComponent.attributes.shape,
      id: editComponent.attributes.shape,
    };
  }

  /**
   * Populates property set getting data from collection
   * @param selectableProperty :Property
   * @returns pupulated property set
   */
  populatePropertySet(selectableProperty: Property, dataToAdd: any, propertiesMap: any = undefined): SelectableItem {
    const propertySet = new SelectableItem();

    if (!selectableProperty || (propertiesMap ? false : !dataToAdd)) {
      return propertySet;
    }

    let valueToAdd = undefined;
    let sortingValueToAdd = undefined;

    if (propertiesMap) {
      valueToAdd = propertiesMap[selectableProperty.propertyName];
      if (
        selectableProperty.sortingPropertyName != undefined &&
        propertiesMap[selectableProperty.sortingPropertyName] != undefined
      ) {
        sortingValueToAdd = Number(propertiesMap[selectableProperty.sortingPropertyName]);
      }
    } else {
      valueToAdd = this.contentService.getJsonProperty(dataToAdd, selectableProperty.propertyName, EType.String);

      sortingValueToAdd = this.contentService.getJsonProperty(
        dataToAdd,
        selectableProperty.sortingPropertyName,
        EType.String
      );

      if (sortingValueToAdd === this.noPropValue) {
        sortingValueToAdd = this.contentService.getJsonProperty(
          dataToAdd,
          selectableProperty.flexiblePropertyName,
          EType.String
        );
      }

      sortingValueToAdd = sortingValueToAdd === this.noPropValue ? undefined : sortingValueToAdd;
    }

    if (valueToAdd !== this.noPropValue) {
      let measureUnitToAdd = this.determineMeasureUnit(valueToAdd);
      let displayValue = valueToAdd.replace(/DN/im, 'DN ');
      displayValue = displayValue.replace(/''/im, ' in');

      if (!isNaN(valueToAdd) && !selectableProperty.propertyName.includes('type')) {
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

  private mapManufacturerComponents(
    properties: Property[],
    components: any[]
  ): Observable<{ selectableItems: SelectableProperties; components: any[] }> {
    const selectableItems: SelectableProperties = {};
    components.forEach((component: any) => {
      properties.forEach((property) => {
        this.populateSelectableItems(selectableItems, property, component);
      });
    });

    properties.forEach((prop) => {
      selectableItems[prop.propertyName] = Array.from(selectableItems[prop.propertyName]).sortSelectableItem();
    });

    return of({ selectableItems, components });
  }

  private mapUnspecifiedComponents(
    properties: Property[],
    components: any[],
    shape: string,
    mapKey: string
  ): Observable<{ selectableItems: SelectableProperties; components: any[] }> {
    const selectableItems: SelectableProperties = {};
    this.isGenericElement = true;
    let unspecifiedMapKeys = unspecifiedCategoriesMap.get(shape);
    let unspecifiedCategory = unspecifiedMapKeys ? unspecifiedMapKeys.get(mapKey) : undefined;
    if (!unspecifiedCategory) {
      return of({ selectableItems: {}, components: [] });
    }

    return this.contentService.getDimensionsForUnspecifiedPLs(unspecifiedCategory).pipe(
      map((dimensions) => {
        if (!dimensions) {
          return { selectableItems: {}, components: [] };
        }
        this.unspecifiedPlsConnectionTypes = dimensions.connectionTypes;
        this.unspecifiedPlsCategoryData = dimensions.categoryData;
        if (dimensions.openingsValues) {
          this.unspecifiedOpeningValuesKeys = Object.keys(dimensions.openingsValues);
        }
        this.addSelectableItemsForUnspecifiedPLS(selectableItems, dimensions, properties);
        return { selectableItems, components };
      })
    );
  }

  /**
   * Determines selectable properties in the UI
   * @param commonProperties:object
   * @returns number of selectable properties
   */
  public getNoOfSelectableProperties(commonProperties: any): number {
    commonProperties = commonProperties ?? {};
    let noOfSelectableProperties = 0;
    for (let [key, _] of Object.entries(commonProperties)) {
      if (key.match(/diameter[0-9]+Description/i) || key === 'type') {
        noOfSelectableProperties++;
      }
    }
    return noOfSelectableProperties;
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

  /**
   * Create a SelectableItem object from unspecified properties values
   * @param valueDescription
   * @param valueToAdd
   * @param isDimensionValue
   * @returns
   */
  private convertUnspecifiedPropsToSelectableItem(
    valueDescription: string,
    valueToAdd: any,
    isDimensionValue: boolean
  ): SelectableItem {
    return {
      sortingValue: valueToAdd,
      displayValue: isDimensionValue ? valueDescription + ' mm' : valueDescription,
      value: valueToAdd?.toString(),
      measureUnit: isDimensionValue ? MeasureUnit.mm : MeasureUnit.none,
      disabled: false,
      softSelected: false,
    };
  }

  /**
   * Add the selectable items based on the dimension object recieved
   * @param selectableItems
   * @param dimensions
   * @param properties
   */
  private addSelectableItemsForUnspecifiedPLS(
    selectableItems: SelectableProperties,
    dimensions: Dimension,
    properties: Property[]
  ) {
    let typeProperty = properties.find((property) => property.propertyName === 'type');
    if (!selectableItems[typeProperty.propertyName]) {
      selectableItems[typeProperty.propertyName] = new Array<SelectableItem>();
    }
    const listOfTypes = dimensions.categoryData.map((item) => item['type']);
    listOfTypes.forEach((type) => {
      selectableItems[typeProperty.propertyName].addSelectableItem(this.convertUnspecifiedPropsToSelectableItem(type, type, false));
    });

    (Object.keys(dimensions.openingsValues) as Array<string>).forEach((opening) => {
      let openingDescrKey = opening + 'Description';
      let openingProperty = properties.find((property) => property.propertyName === openingDescrKey);
      if (openingProperty != undefined) {
        if (!selectableItems[openingProperty.propertyName]) {
          selectableItems[openingProperty.propertyName] = new Array<SelectableItem>();
        }

        const descriptionsCount = dimensions.openingsDescriptions[openingDescrKey].length;
        const valuesCount = dimensions.openingsValues[opening].length;
        const count = descriptionsCount > valuesCount ? valuesCount : descriptionsCount;
        for (let i = 0; i < count; i++) {
          let openingDescription = dimensions.openingsDescriptions[openingDescrKey][i];
          let openingValue = dimensions.openingsValues[opening][i];
          selectableItems[openingProperty.propertyName].addSelectableItem(
            this.convertUnspecifiedPropsToSelectableItem(openingDescription, openingValue, true)
          );
        }
      }
    });

    properties.forEach((prop) => {
      selectableItems[prop.propertyName] = Array.from(selectableItems[prop.propertyName]).sortSelectableItem();
    });
  }

  private populateSelectableItems(selectableItems: SelectableProperties, property: Property, component: any) {
    if (!selectableItems[property.propertyName]) {
      selectableItems[property.propertyName] = new Array<SelectableItem>();
    }
    selectableItems[property.propertyName].addSelectableItem(
      this.populatePropertySet(
        property,
        this.contentService.getComponentContributors(component, 'stabi').data.templateAttributes
      )
    );
  }
}
