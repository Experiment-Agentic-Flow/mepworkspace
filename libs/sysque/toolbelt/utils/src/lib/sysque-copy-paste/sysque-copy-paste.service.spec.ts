/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { SysQueCopyPasteService } from './sysque-copy-paste.service';


describe('SysQueCopyPasteService', () => {
  let service: SysQueCopyPasteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SysQueCopyPasteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});