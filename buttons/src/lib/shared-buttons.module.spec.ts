/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { async, TestBed } from '@angular/core/testing';
import { SharedButtonsModule } from './shared-buttons.module';

describe('SharedButtonsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedButtonsModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(SharedButtonsModule).toBeDefined();
  });
});
