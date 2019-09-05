/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { EsElementSelectorShellModule } from './es-element-selector-shell.module';

describe('EsElementSelectorShellModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsElementSelectorShellModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(EsElementSelectorShellModule).toBeDefined();
  });
});
