/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyPath } from '@hcworkspace/teklamep/shared/content-service';
import { stringEmpty } from '../util-data';

/**
 * Filters interface
 */
export interface FilterProperties {
  manufacturers: string[];
  discipline: string;
  componentGroup: string;
  productType: string;
  additionalFilters: AdditionalFilter[];
}

export class AdditionalFilter {
  constructor(
    name: string,
    stabiFilterProperty: string,
    propertyPath: PropertyPath,
    valuesTypes?: FilterValueType,
    value?: string | string[]
  ) {
    this.name = name;
    this.stabiFilterProperty = stabiFilterProperty;
    this.propertyPath = propertyPath; //to delete if the component cache is not needed anymore
    this.valuesType = valuesTypes ?? this.valuesType;
    this.value = value ?? stringEmpty;
  }
  readonly name: string;
  readonly propertyPath: PropertyPath;
  readonly stabiFilterProperty: string;
  readonly valuesType: FilterValueType = FilterValueType.Standard;
  value: string | string[];
  hasValue(): boolean {
    return (
      !!this.value &&
      (!!Number.parseInt(this.value as any, 10) ||
        (Array.isArray(this.value) && !!this.value.length) ||
        (!Array.isArray(this.value) && !!this.value.trim()))
    );
  }
}

export enum FilterValueType {
  Standard,
  Range,
}
