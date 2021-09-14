/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedContentServiceModule } from './teklamep-shared-content-service.module';

describe('TeklamepSharedContentServiceModule', () => {
  beforeEach(async(() => {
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
