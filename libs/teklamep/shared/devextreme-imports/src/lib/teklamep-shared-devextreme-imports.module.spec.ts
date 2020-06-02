/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSharedDevextremeImportsModule } from './teklamep-shared-devextreme-imports.module';

describe('TeklamepSharedDevextremeImportsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedDevextremeImportsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSharedDevextremeImportsModule).toBeDefined();
  });
});
