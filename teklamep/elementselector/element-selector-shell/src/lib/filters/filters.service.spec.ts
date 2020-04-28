/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import {
  categories,
  pipeCategories
} from '@contentselectorworkspacenew/es/util';

import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { of } from 'rxjs';

describe('FiltersService', () => {
  let service: FiltersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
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
      ['flowpath', 'flowpath', Array.from(pipeCategories.keys())],
      [undefined, 'bend', Array.from(categories.keys())]
    )
    .it(
      'load categories',
      (userCategory, setUserCategory, expectedCategories) => {
        spyOnProperty(UserConfig, 'Category').and.returnValue(userCategory);

        service.loadCategories().subscribe(loadedCategories => {
          expect(loadedCategories.categoriesList.length).toBe(
            expectedCategories.length
          );
          expect(loadedCategories.categoriesList).toEqual(expectedCategories);
          expect(loadedCategories.defaultFitting).toBe(setUserCategory);
        });
      }
    );

  using
    .cases(
      [
        ['Bend', 'Connection piece'],
        ['bend', 'connection'],
        [
          { id: 'bend', name: 'Bend' },
          { id: 'connection', name: 'Connection piece' }
        ]
      ],
      [undefined, undefined, undefined],
      [[], [], undefined]
    )
    .it(
      'translate categories',
      (translateResult, categoriesKey, translateCategoriesResult) => {
        spyOn(
          (service as any).translateService,
          'selectTranslateObject'
        ).and.returnValue(of(translateResult));

        service
          .translateCategories(categoriesKey)
          .subscribe(translatedCategories => {
            expect(translatedCategories).toEqual(translateCategoriesResult);
          });
      }
    );
});
