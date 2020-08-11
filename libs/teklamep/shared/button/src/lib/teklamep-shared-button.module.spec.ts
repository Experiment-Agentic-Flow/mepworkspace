/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedButtonModule } from './teklamep-shared-button.module';

describe('TeklamepSharedButtonModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedButtonModule).toBeDefined();
  });
});
