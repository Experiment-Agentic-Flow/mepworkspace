/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepElementselectorUtilModule } from './teklamep-elementselector-util.module';

describe('TeklamepElementselectorUtilModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepElementselectorUtilModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepElementselectorUtilModule).toBeDefined();
  });
});
