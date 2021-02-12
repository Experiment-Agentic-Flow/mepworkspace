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
      imports: [TranslocoTestingModule]
    })
  );

  describe('getSelectionOptions', () => {
    it('should get the selection options from SelectionService', () => {
      const subject = TestBed.inject(SelectionService);
      const expectedOptions: SelectionOptions[] = [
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
      const res = subject.getSelectionOptions();
      expect(res).toEqual(expectedOptions);
    });
  });
});
