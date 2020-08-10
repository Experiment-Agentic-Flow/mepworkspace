/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepSystemmanagerShellModule } from './teklamep-systemmanager-shell.module';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';

describe('TeklamepSystemmanagerShellModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerShellModule, TeklamepSharedButtonModule, TeklamepSharedErrorModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSystemmanagerShellModule).toBeDefined();
  });
});
