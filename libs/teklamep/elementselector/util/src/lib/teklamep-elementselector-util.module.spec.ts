/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepElementselectorUtilModule } from './teklamep-elementselector-util.module';

describe('TeklamepElementselectorUtilModule', () => {
  beforeEach(async(() => {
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
