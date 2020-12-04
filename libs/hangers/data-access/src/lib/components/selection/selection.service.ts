/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

const options: string[] = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];

@Injectable({
  providedIn: 'root'
})
export class SelectionService {
  constructor(private readonly translateService: TranslocoService) {}

  getSelectionOptions(): string[] {
    return options;
  }
}
