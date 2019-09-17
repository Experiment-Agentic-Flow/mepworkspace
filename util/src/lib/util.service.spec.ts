/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { UtilsService } from './utils-service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('UtilsService', () => {
  let utilService: UtilsService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UtilsService]
    });

    utilService = TestBed.get(UtilsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(utilService).toBeTruthy();
  });
});
