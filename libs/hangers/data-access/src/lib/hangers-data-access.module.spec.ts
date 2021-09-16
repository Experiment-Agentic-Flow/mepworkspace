/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { HangersDataAccessModule } from './hangers-data-access.module';

describe('HangersDataAccesModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HangersDataAccessModule.forRoot()],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HangersDataAccessModule).toBeDefined();
  });
});
