/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

export class SelectionOptions {
  ID: string;
  Name: string;
}

let options: SelectionOptions[] = [
  {
    ID: 'SELECTELEMENTSSYSTEM',
    Name: 'System(s) of selected elements'
  },
  {
    ID: 'SELECTELEMENTS',
    Name: 'Selected elements'
  },
  {
    ID: 'SELECTVIEW',
    Name: 'Current view'
  },
  {
    ID: 'SELECTMODEL',
    Name: 'Entire model'
  }
];

@Injectable({
  providedIn: 'root'
})
export class SelectionService {
  constructor(private readonly translateService: TranslocoService) {}

  getSelectionOptions(): SelectionOptions[] {
    return options;
  }
}
