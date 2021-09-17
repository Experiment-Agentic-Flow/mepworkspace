/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedButtonsModule } from './teklamep-shared-buttons.module';

describe('TeklamepSharedButtonsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonsModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedButtonsModule).toBeDefined();
  });
});
