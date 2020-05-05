/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { TeklamepElementselectorShellModule } from './teklamep-elementselector-shell.module';

describe('TeklamepElementselectorShellModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepElementselectorShellModule]
    }).compileComponents();
  }));

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(TeklamepElementselectorShellModule).toBeDefined();
  });
});
