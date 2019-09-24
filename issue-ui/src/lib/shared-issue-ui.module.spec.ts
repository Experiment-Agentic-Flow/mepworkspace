/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedIssueUiModule } from './shared-issue-ui.module';

describe('SharedIssueUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedIssueUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedIssueUiModule).toBeDefined();
  });
});
