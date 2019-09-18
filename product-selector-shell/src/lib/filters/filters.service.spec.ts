/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { StoreModule } from '@ngrx/store';

describe('FiltersService', () => {
  let service: FiltersService;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [StoreModule.forRoot({})] });
    service = TestBed.get(FiltersService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
