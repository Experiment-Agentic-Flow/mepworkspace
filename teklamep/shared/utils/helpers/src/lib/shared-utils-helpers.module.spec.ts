/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUtilsHelpersModule } from './shared-utils-helpers.module';

describe('SharedUtilsHelpersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUtilsHelpersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUtilsHelpersModule).toBeDefined();
  });
});
