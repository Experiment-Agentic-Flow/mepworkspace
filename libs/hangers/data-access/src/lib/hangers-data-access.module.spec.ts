/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { HangersDataAccessModule } from './hangers-data-access.module';

describe('HangersDataAccesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HangersDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HangersDataAccessModule).toBeDefined();
  });
});
