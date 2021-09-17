/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedContentServiceModule } from './teklamep-shared-content-service.module';

describe('TeklamepSharedContentServiceModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedContentServiceModule],
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepSharedContentServiceModule).toBeDefined();
  });
});
