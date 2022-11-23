/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { FiltersService } from './filters.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import {
  Discipline,
  ductRoundFittingsCategories,
  ductRectangularCategories,
  ductRoundCategories,
  pipeCategories,
  RectangularShape,
  RoundShape,
  shapesFittings,
  ductRectFittingsCategories,
  ductRectangularRoundFittingsCategories,
  RectangularRoundShape,
} from '@hcworkspace/teklamep/elementselector/util';

import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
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
        {
          provide: 'predefinedServiceUrl',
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
      fitting: 'pipe',
      expectedCategories: pipeCategories,
    },
    {
      openMode: OpenMode.ForFlowpaths,
      discipline: Discipline.Ventilation,
      shape: { id: RoundShape, name: RoundShape },
      fitting: 'duct Round',
      expectedCategories: ductRoundCategories,
    },
    {
      openMode: OpenMode.ForFlowpaths,
      discipline: Discipline.Ventilation,
      shape: { id: RectangularShape, name: RectangularShape },
      fitting: 'duct',
      expectedCategories: ductRectangularCategories,
    },
    {
      openMode: OpenMode.ForFittings,
      discipline: Discipline.Ventilation,
      shape: { id: RoundShape, name: RoundShape },
      fitting: 'elbow',
      expectedCategories: ductRoundFittingsCategories,
    },
    {
      openMode: OpenMode.ForFittings,
      discipline: Discipline.Ventilation,
      shape: { id: RectangularShape, name: RectangularShape },
      fitting: 'elbow',
      expectedCategories: ductRectFittingsCategories,
    },
    {
      openMode: OpenMode.ForFittings,
      discipline: Discipline.Ventilation,
      shape: { id: RectangularRoundShape, name: RectangularRoundShape },
      fitting: 'elbow',
      expectedCategories: ductRectangularRoundFittingsCategories,
    } 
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
