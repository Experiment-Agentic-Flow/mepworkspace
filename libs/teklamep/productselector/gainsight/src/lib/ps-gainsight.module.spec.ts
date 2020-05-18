/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { PsGainsightModule } from './ps-gainsight.module';

describe('PsGainsightModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PsGainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PsGainsightModule).toBeDefined();
  });
});
