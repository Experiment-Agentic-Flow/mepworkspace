/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'productproperty' })
export class PropertyPipe implements PipeTransform {
  private readonly noPropValue = '-';
  private readonly unknown = 'unknown';

  transform(value: any, additionalString?: string): any {
    const returnValue =
      value === null || value === undefined
        ? this.unknown
        : value === this.noPropValue
        ? this.unknown
        : isNaN(value) && value.toString() === 'NaN'
        ? this.unknown
        : value.toString();
    return additionalString && returnValue !== this.unknown
      ? returnValue + additionalString
      : returnValue;
  }
}
