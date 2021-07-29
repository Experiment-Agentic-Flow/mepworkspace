/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import { pipeFittingsCategories, pipeCategories } from '@hcworkspace/teklamep/elementselector/util';

import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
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

    service = TestBed.inject(FiltersService);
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
      [undefined, 'bend', Array.from(pipeFittingsCategories.keys())]
    )
    .it('load categories', (userCategory, setUserCategory, expectedCategories) => {
      spyOnProperty(UserConfig, 'Category').and.returnValue(userCategory);

      service.loadCategories('Piping').subscribe(loadedCategories => {
        expect(loadedCategories.categoriesList.length).toBe(expectedCategories.length);
        expect(loadedCategories.categoriesList).toEqual(expectedCategories);
        expect(loadedCategories.defaultFitting).toBe(setUserCategory);
      });
    });
});
