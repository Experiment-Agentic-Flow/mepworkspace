// Copyright (c) Trimble Inc. All rights reserved.
import { async, TestBed } from '@angular/core/testing';
import { SharedUtilsUserConfigModule } from './shared-utils-user-config.module';

describe('SharedUtilsUserConfigModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUtilsUserConfigModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUtilsUserConfigModule).toBeDefined();
  });
});
