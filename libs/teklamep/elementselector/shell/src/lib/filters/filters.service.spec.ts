/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import { shapes } from '@hcworkspace/teklamep/elementselector/util';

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
            missingHandler: { logMissingKey: false },
          },
        },
      ],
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
      ['Piping', 'bend', Array.from(shapes.get('Round'))],
      ['Ventilation', 'bend', Array.from(shapes.get('Round'))]
    )
    .it('load categories', (discipline, fitting, expectedCategories) => {
      service.loadCategories(discipline, { id: 'Round', name: 'Round' }).subscribe((loadedCategories) => {
        expect(loadedCategories.categoriesList.length).toBe(expectedCategories.length);
        expect(loadedCategories.categoriesList).toEqual(expectedCategories);
        expect(loadedCategories.defaultFitting).toBe(fitting);
      });
    });
});
