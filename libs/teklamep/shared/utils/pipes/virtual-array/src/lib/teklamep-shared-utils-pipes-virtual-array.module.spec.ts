/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsPipesVirtualArrayModule } from './teklamep-shared-utils-pipes-virtual-array.module';

describe('TeklamepSharedUtilsPipesVirtualArrayModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsPipesVirtualArrayModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsPipesVirtualArrayModule).toBeDefined();
  });
});
