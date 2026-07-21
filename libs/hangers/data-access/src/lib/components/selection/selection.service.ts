/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export class SelectionOptions {
  ID: string;
  Name: string;
}

@Injectable({
  providedIn: 'root',
})
export class SelectionService {
  constructor(private translocoService: TranslocoService) {}

  options: SelectionOptions[] = [
    {
      ID: 'SELECTELEMENTSSYSTEM',
      Name: 'System(s) of selected elements',
    },
    {
      ID: 'SELECTELEMENTS',
      Name: 'Selected elements',
    },
    {
      ID: 'SELECTVIEW',
      Name: 'Current view',
    },
    {
      ID: 'SELECTMODEL',
      Name: 'Entire model',
    },
  ];

  getSelectionOptions(): SelectionOptions[] {
    this.translocoService
      .selectTranslate('selection.systemsOfSelectedElements')
      .subscribe((value) => (this.options[0].Name = value));
    this.translocoService
      .selectTranslate('selection.selectedElements')
      .subscribe((value) => (this.options[1].Name = value));
    this.translocoService.selectTranslate('selection.currentView').subscribe((value) => (this.options[2].Name = value));
    this.translocoService.selectTranslate('selection.entireModel').subscribe((value) => (this.options[3].Name = value));
    return this.options;
  }
}
