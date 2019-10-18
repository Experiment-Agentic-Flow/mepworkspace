/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { StoreModule } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { valvesCategories } from '@contentselectorworkspacenew/ps/util';

describe('FiltersService', () => {
  let service: FiltersService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), TranslateModule.forRoot()]
    });
    service = TestBed.get(FiltersService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('load categories', () => {
    service.loadCategories().subscribe(categories => {
      expect(categories.length).toBe(valvesCategories.length);
    });
  });
});
