/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import { ductCategories, pipeCategories, shapes } from '@hcworkspace/teklamep/elementselector/util';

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
      ['flowpath', 'Piping', { id: 'Round', name: 'Round' }, 'flowpath', Array.from(pipeCategories.keys())],
      ['flowpath', 'Ventilation', { id: 'Round', name: 'Round' }, 'flowpath', Array.from(pipeCategories.keys())],
      [
        'flowpath',
        'Ventilation',
        { id: 'Rectangular', name: 'Rectangular' },
        'flowpathrect',
        Array.from(ductCategories.keys()),
      ],
      [
        null,
        'Ventilation',
        { id: 'Rectangular', name: 'Rectangular' },
        'bendrect',
        Array.from(shapes.get('Rectangular')),
      ]
    )
    .it('load categories', (openMode, discipline, shape, fitting, expectedCategories) => {
      (UserConfig as any).category = openMode;
      service.loadCategories(discipline, shape).subscribe((loadedCategories) => {
        expect(loadedCategories.categoriesList.length).toBe(expectedCategories.length);
        expect(loadedCategories.categoriesList).toEqual(expectedCategories);
        expect(loadedCategories.defaultFitting).toBe(fitting);
      });
    });
});
