/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUtilsPipesMarkTextModule } from './shared-utils-pipes-mark-text.module';

describe('SharedUtilsPipesMarkTextModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUtilsPipesMarkTextModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUtilsPipesMarkTextModule).toBeDefined();
  });
});
