/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSharedDevextremeImportsModule } from './teklamep-shared-devextreme-imports.module';

describe('TeklamepSharedDevextremeImportsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedDevextremeImportsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedDevextremeImportsModule).toBeDefined();
  });
});
