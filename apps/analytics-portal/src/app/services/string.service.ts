/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class StringService {
  constructor() {}

  clampStringToLength(stringToClamp: string, characterCount: number, endingString: string = '...'): string {
    const arrayOfWords = stringToClamp.split(/[ ,]+/);
    let result = '';

    for (let i = 0; i < arrayOfWords.length; i++) {
      if (result.length + arrayOfWords[i].length <= characterCount) {
        result = `${result} ${arrayOfWords[i]}`.trim();
      } else {
        result = `${result}${endingString}`;
        break;
      }
    }

    return result;
  }
}
