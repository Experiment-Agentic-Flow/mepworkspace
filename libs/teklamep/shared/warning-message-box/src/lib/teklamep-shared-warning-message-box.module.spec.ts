/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedWarningMessageBoxModule } from './teklamep-shared-warning-message-box.module';

describe('TeklamepSharedWarningMessageBoxModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedWarningMessageBoxModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedWarningMessageBoxModule).toBeDefined();
  });
});
