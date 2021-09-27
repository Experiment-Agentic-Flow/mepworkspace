/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedWarningMessageBoxModule } from './teklamep-shared-warning-message-box.module';

describe('TeklamepSharedWarningMessageBoxModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedWarningMessageBoxModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedWarningMessageBoxModule).toBeDefined();
  });
});
