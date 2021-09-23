/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsPipesMarkTextModule } from './teklamep-shared-utils-pipes-mark-text.module';

describe('SharedUtilsPipesMarkTextModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsPipesMarkTextModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsPipesMarkTextModule).toBeDefined();
  });
});
