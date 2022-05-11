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

export enum FilterValueType {
  Standard,
  Range,
}

export class AdditionalFilter {
  constructor(
    name: string,
    serviceCallFilterProperty: string,
    propertyPath: PropertyPath,
    valuesTypes?: FilterValueType,
    value?: string | string[]
  ) {
    this.name = name;
    this.serviceCallFilterProperty = serviceCallFilterProperty; // used in components request filter creation
    this.propertyPath = propertyPath; //used in cache, delete if the component cache is not needed anymore
    this.valuesType = valuesTypes ?? FilterValueType.Standard;
    this.value = value ?? stringEmpty;
  }
  readonly name: string;
  readonly propertyPath: PropertyPath;
  readonly serviceCallFilterProperty: string;
  readonly valuesType: FilterValueType;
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
