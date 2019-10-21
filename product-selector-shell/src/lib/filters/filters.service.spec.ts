/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { StoreModule } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs/internal/observable/of';
import { using } from 'jasmine-test-cases';

import {
  valvesCategories,
  pumpsCategories
} from '@contentselectorworkspacenew/ps/util';

import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';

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

  using
    .cases(
      ['pump', pumpsCategories.length],
      [undefined, valvesCategories.length]
    )
    .it('load categories', (userCategory, expectedCategoriesLength) => {
      UserConfig.category = userCategory;
      service.loadCategories().subscribe(categories => {
        expect(categories.length).toBe(expectedCategoriesLength);
      });
    });

  using
    .cases(
      [
        { VALVE: 'Valve', BALLVALVE: 'Ball Valve' },
        ['VALVE', 'BALLVALVE'],
        [
          { id: 'BALLVALVE', name: 'Ball Valve' },
          { id: 'VALVE', name: 'Valve' }
        ]
      ],
      [undefined, undefined, undefined],
      [[], [], undefined]
    )
    .it(
      'translate categories',
      (translateResult, categoriesKey, translateCategoriesResult) => {
        spyOn((service as any).translateService, 'get').and.returnValue(
          of(translateResult)
        );
        const categories = service.translateCategories(categoriesKey);

        expect(categories).toEqual(translateCategoriesResult);
      }
    );
});
