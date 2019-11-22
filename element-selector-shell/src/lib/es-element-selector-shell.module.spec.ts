/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';
import * as shellModule from './es-element-selector-shell.module';

describe('EsElementSelectorShellModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [shellModule.EsElementSelectorShellModule]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(shellModule.EsElementSelectorShellModule).toBeDefined();
  });
});
