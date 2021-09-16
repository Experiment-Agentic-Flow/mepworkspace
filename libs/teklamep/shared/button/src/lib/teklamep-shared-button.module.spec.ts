/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedButtonModule } from './teklamep-shared-button.module';

describe('TeklamepSharedButtonModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedButtonModule).toBeDefined();
  });
});
