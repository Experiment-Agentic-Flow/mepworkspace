/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { TeklamepSystemmanagerShellModule } from './teklamep-systemmanager-shell.module';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';

describe('TeklamepSystemmanagerShellModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerShellModule, TeklamepSharedButtonModule, TeklamepSharedErrorModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSystemmanagerShellModule).toBeDefined();
  });
});
