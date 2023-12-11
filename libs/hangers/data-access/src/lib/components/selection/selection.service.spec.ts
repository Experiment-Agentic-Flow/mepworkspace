/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SelectionOptions, SelectionService } from './selection.service';

describe('SelectionService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ]
    })
  );

  describe('getSelectionOptions', () => {
    it('should get the selection options from SelectionService', () => {
      const subject = TestBed.inject(SelectionService);
      const expectedOptions: SelectionOptions[] = [
        {
          ID: 'SELECTELEMENTSSYSTEM',
          Name: 'en.selection.systemsOfSelectedElements'
        },
        {
          ID: 'SELECTELEMENTS',
          Name: 'en.selection.selectedElements'
        },
        {
          ID: 'SELECTVIEW',
          Name: 'en.selection.currentView'
        },
        {
          ID: 'SELECTMODEL',
          Name: 'en.selection.entireModel'
        }
      ];
      const res = subject.getSelectionOptions();
      expect(res).toEqual(expectedOptions);
    });
  });
});
