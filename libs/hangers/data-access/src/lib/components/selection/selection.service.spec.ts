/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SelectionService } from './selection.service';


describe('SelectionService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [TranslocoTestingModule]
  }));

  // it('should be created', () => {
  //   const service: SelectionService = TestBed.inject(SelectionService);
  //   expect(service).toBeTruthy();
  // });

  describe('getSelectionOptions', () => {
    it('should get the selection options from SelectionService', () => {
      const subject = TestBed.inject(SelectionService);
      const expectedOptions: string[] = ['System(s) of selected elements', 'Selected elements', 'Current view', 'Entire model'];
      const res = subject.getSelectionOptions();
      expect(res).toEqual(expectedOptions);
    });
  });
});
