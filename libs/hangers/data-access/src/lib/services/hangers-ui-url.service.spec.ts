/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HangersUiUrlService } from './hangers-ui-url.service';

describe('HangersUiUrlService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: HangersUiUrlService = TestBed.inject(HangersUiUrlService);
    expect(service).toBeTruthy();
  });
});
