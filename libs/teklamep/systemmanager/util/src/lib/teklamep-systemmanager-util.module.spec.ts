/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSystemmanagerUtilModule } from './teklamep-systemmanager-util.module';

describe('TeklamepSystemmanagerUtilModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerUtilModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSystemmanagerUtilModule).toBeDefined();
  });
});
