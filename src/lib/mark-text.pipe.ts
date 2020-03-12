/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'markText'
})
export class MarkTextPipe implements PipeTransform {
  transform(value: any, args: any): any {
    if (!args) {
      return value;
    }

    args = escape(args);
    const re = new RegExp(args, 'gi'); // 'gi' for case insensitive and can use 'g' if you want the search to be case sensitive.
    const match = value.match(re);

    // if there's no match, just return the original value.
    return match
      ? value.replace(re, `<strong>${match[0].toString()}</strong>`)
      : value;
  }
}
