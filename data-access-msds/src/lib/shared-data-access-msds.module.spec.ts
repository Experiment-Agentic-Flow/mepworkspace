/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { async, TestBed } from '@angular/core/testing';
import { SharedDataAccessMsdsModule } from './shared-data-access-msds.module';

describe('SharedDataAccessMsdsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDataAccessMsdsModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(SharedDataAccessMsdsModule).toBeDefined();
  });
});
