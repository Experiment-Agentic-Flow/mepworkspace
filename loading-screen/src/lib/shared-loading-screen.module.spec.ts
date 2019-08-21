/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedLoadingScreenModule } from './shared-loading-screen.module';

describe('SharedLoadingScreenModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedLoadingScreenModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedLoadingScreenModule).toBeDefined();
  });
});
