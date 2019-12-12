/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUtilsPipesVirtualArrayModule } from './shared-utils-pipes-virtual-array.module';

describe('SharedUtilsPipesVirtualArrayModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUtilsPipesVirtualArrayModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUtilsPipesVirtualArrayModule).toBeDefined();
  });
});
