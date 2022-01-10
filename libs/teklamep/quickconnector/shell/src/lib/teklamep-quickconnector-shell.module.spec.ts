/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, waitForAsync } from '@angular/core/testing';
import { TeklamepQuickconnectorShellModule } from './teklamep-quickconnector-shell.module';

describe('NsNodeSolverShellModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepQuickconnectorShellModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepQuickconnectorShellModule).toBeDefined();
  });
  
});
