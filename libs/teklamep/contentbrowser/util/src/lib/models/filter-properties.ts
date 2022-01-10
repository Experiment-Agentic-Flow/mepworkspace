/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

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
  constructor(name: string, propertyPath: string, isStabiProperty: boolean, value?: string | string[]) {
    this.name = name;
    this.propertyPath = propertyPath; //to delete if the component cache is not needed anymore
    this.isStabiProperty = isStabiProperty; //to delete if the component cache is not needed anymore
    this.value = value ?? stringEmpty;
  }
  readonly name: string;
  readonly propertyPath: string;
  readonly isStabiProperty: boolean;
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
