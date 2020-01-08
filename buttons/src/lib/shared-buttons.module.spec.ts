/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import * as buttonModule from './shared-buttons.module';

describe('SharedButtonsModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [buttonModule.SharedButtonsModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(buttonModule.SharedButtonsModule).toBeDefined();
  });
});
