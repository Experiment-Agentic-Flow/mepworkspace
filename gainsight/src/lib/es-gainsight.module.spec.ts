/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { EsGainsightModule } from './es-gainsight.module';

describe('EsGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EsGainsightModule).toBeDefined();
  });
});
