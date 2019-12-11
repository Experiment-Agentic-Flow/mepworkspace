/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUtilsNameofModule } from './shared-utils-nameof.module';

describe('SharedUtilsNameofModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUtilsNameofModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUtilsNameofModule).toBeDefined();
  });
});
