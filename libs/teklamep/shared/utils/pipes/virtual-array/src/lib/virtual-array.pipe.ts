/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'virtualArray'
})
export class VirtualArrayPipe implements PipeTransform {
  transform(value: number): any {
    if (!value) {
      return new Array();
    }
    return new Array(value);
  }
}
