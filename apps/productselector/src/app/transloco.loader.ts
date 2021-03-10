/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient } from '@angular/common/http';
import {
  Translation,
  TRANSLOCO_LOADER,
  TranslocoLoader
} from '@ngneat/transloco';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HttpLoader implements TranslocoLoader {
  constructor(private readonly http: HttpClient) {}

  getTranslation(langPath: string) {
    return this.http.get<Translation>(`./assets/translations/${langPath}.json`);
  }
}

export const httpLoader = { provide: TRANSLOCO_LOADER, useClass: HttpLoader };
