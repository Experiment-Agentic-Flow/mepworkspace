/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedLoadingScreenModule } from './teklamep-shared-loading-screen.module';

describe('TeklamepSharedLoadingScreenModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedLoadingScreenModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedLoadingScreenModule).toBeDefined();
  });
});
