/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import {
  ductCategories,
  pipeCategories,
  RectangularShape,
  RoundShape,
  shapesFittingsKeys,
} from '@hcworkspace/teklamep/elementselector/util';

import { Discipline, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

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
      [
        OpenMode.ForFlowpaths,
        Discipline.Piping,
        { id: RoundShape, name: RoundShape },
        'flowpath',
        Array.from(pipeCategories.keys()),
      ],
      [
        OpenMode.ForFlowpaths,
        Discipline.Ventilation,
        { id: RoundShape, name: RoundShape },
        'flowpath',
        Array.from(pipeCategories.keys()),
      ],
      [
        OpenMode.ForFlowpaths,
        Discipline.Ventilation,
        { id: RectangularShape, name: RectangularShape },
        'flowpathrect',
        Array.from(ductCategories.keys()),
      ],
      [
        null,
        Discipline.Ventilation,
        { id: RectangularShape, name: RectangularShape },
        'bendrect',
        Array.from(shapesFittingsKeys.get(RectangularShape)),
      ]
    )
    .it('load categories', (openMode, discipline, shape, fitting, expectedCategories) => {
      (UserConfig as any).openMode = openMode;
      service.loadCategories(discipline, shape).subscribe((loadedCategories) => {
        expect(loadedCategories.categoriesList.length).toBe(expectedCategories.length);
        expect(loadedCategories.categoriesList).toEqual(expectedCategories);
        expect(loadedCategories.defaultFitting).toBe(fitting);
      });
    });
});
