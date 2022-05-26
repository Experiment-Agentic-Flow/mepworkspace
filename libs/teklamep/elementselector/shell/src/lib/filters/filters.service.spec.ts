/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';

import {
  ductCategories,
  ductFittingsCategories,
  pipeCategories,
  RectangularShape,
  RoundShape,
  shapesFittings,
} from '@hcworkspace/teklamep/elementselector/util';

import { Discipline, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentService, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { of } from 'rxjs/internal/observable/of';

describe('FiltersService', () => {
  let service: FiltersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        ContentService,
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
        {
          provide: 'topazV3ApiUrl',
          useValue: '',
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

  [
    {
      openMode: OpenMode.ForFlowpaths,
      discipline: Discipline.Piping,
      shape: { id: RoundShape, name: RoundShape },
      fitting: 'flowpath',
      expectedCategories: pipeCategories,
    },
    {
      openMode: OpenMode.ForFlowpaths,
      discipline: Discipline.Ventilation,
      shape: { id: RoundShape, name: RoundShape },
      fitting: 'flowpath',
      expectedCategories: pipeCategories,
    },
    {
      openMode: OpenMode.ForFlowpaths,
      discipline: Discipline.Ventilation,
      shape: { id: RectangularShape, name: RectangularShape },
      fitting: 'flowpathrect',
      expectedCategories: ductCategories,
    },
    {
      openMode: OpenMode.ForFittings,
      discipline: Discipline.Piping,
      shape: { id: RectangularShape, name: RectangularShape },
      fitting: 'bendrect',
      expectedCategories: ductFittingsCategories,
    },
  ].forEach((args) => {
    it('load categories', async () => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(args.openMode);
      const result = await service.loadCategories(args.discipline, args.shape).toPromise();
      expect(result.categoriesMap).toEqual(args.expectedCategories);
      expect(result.defaultFitting).toBe(args.fitting);
    });
  });

  [
    { discipline: Discipline.Piping, openMode: OpenMode.ForFlowpaths, expectedShapes: [RoundShape] },
    { discipline: Discipline.Piping, openMode: OpenMode.ForFittings, expectedShapes: [RoundShape] },
    {
      discipline: Discipline.Ventilation,
      openMode: OpenMode.ForFlowpaths,
      expectedShapes: [RoundShape, RectangularShape],
    },
    { discipline: Discipline.Ventilation, openMode: OpenMode.ForFittings, expectedShapes: [...shapesFittings.keys()] },
  ].forEach((args) => {
    it('getAvailableShapes', async () => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(args.openMode);
      const result = await service.getAvailableShapes(args.discipline).toPromise();
      const expectedResult = args.expectedShapes.map((value) => {
        return {
          id: value,
          name: value,
        };
      });
      expect(result).toEqual(expectedResult);
    });
  });

  it('getAvailableDisciplines', async () => {
    const testDiscipline = 'TestDiscipline';
    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(
      of({ classifications: { items: [testDiscipline] } })
    );
    const expectedResult = [{ id: testDiscipline, name: testDiscipline }];

    const result = await service.getAvailableDisciplines().toPromise();

    expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(
      PropertyConstants.TradeDisciplines
    );
    expect(result).toEqual(expectedResult);
  });
});
