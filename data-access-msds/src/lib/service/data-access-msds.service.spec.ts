/*
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { TestBed } from '@angular/core/testing';
import { DataAccessMsdsService } from './data-access-msds.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('DataAccessMsdsService', () => {
  let service: DataAccessMsdsService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataAccessMsdsService]
    });

    service = TestBed.get(DataAccessMsdsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
