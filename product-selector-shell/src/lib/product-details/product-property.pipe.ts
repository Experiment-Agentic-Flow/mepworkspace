/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Pipe({ name: 'productproperty' })
export class PropertyPipe implements PipeTransform {
  private readonly noPropValue = '-';
  private unknown = 'unknown';

  constructor(private readonly translateService: TranslocoService) {
    this.translateService.selectTranslateObject(this.unknown).subscribe((translation) => {
      this.unknown = translation;
    });
  }

  transform(
    value: any,
    additionalString?: string,
    additionalStringPositionFront: boolean = false
  ): any {
    const returnValue =
      value === null || value === undefined
        ? this.unknown
        : value === this.noPropValue
          ? this.unknown
          : isNaN(value) && value.toString() === 'NaN'
            ? this.unknown
            : value.toString();

    return additionalString && returnValue !== this.unknown
      ? additionalStringPositionFront
        ? additionalString + returnValue
        : returnValue + additionalString
      : returnValue;
  }
}
