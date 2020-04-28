/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUserInfoModule } from './shared-user-info.module';

describe('SharedUserInfoModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUserInfoModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUserInfoModule).toBeDefined();
  });
});
