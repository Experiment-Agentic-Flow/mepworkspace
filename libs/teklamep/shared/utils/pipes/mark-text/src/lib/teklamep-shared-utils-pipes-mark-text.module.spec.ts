/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedUtilsPipesMarkTextModule } from './teklamep-shared-utils-pipes-mark-text.module';

describe('SharedUtilsPipesMarkTextModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedUtilsPipesMarkTextModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedUtilsPipesMarkTextModule).toBeDefined();
  });
});
