/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUiBreadcrumbsModule } from './shared-ui-breadcrumbs.module';

describe('SharedUiBreadcrumbsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUiBreadcrumbsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUiBreadcrumbsModule).toBeDefined();
  });
});
