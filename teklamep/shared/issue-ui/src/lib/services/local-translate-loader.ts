/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TranslateLoader } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { TRANSLATIONS } from '../translations';

export class LocalTranslateLoader implements TranslateLoader {
  getTranslation(lang: string): Observable<any> {
      return of(TRANSLATIONS[lang]);
  }
}
