/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { EsUtilModule } from './es-util.module';

describe('EsUtilModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsUtilModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(EsUtilModule).toBeDefined();
  });
});
