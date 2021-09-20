/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsPipesVirtualArrayModule } from './teklamep-shared-utils-pipes-virtual-array.module';

describe('TeklamepSharedUtilsPipesVirtualArrayModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsPipesVirtualArrayModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsPipesVirtualArrayModule).toBeDefined();
  });
});
