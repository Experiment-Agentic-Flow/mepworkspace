/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs/internal/observable/of';
import { using } from 'jasmine-test-cases';

import { FiltersService } from './filters.service';
import {
  valvesSubcategories,
  pumpsSubcategories
} from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { FiltersComponentDataMocks } from './filters.component.mocks';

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
      ['pump', pumpsSubcategories.length],
      [undefined, valvesSubcategories.length]
    )
    .it('load categories', (userCategory, expectedCategoriesLength) => {
      spyOnProperty(UserConfig, 'Category').and.returnValue(userCategory);

      service.loadCategories().subscribe(categories => {
        expect(categories.length).toBe(expectedCategoriesLength);
      });
    });

  using
    .cases(
      [
        ['Valve', 'Ball Valve'],
        ['VALVE', 'BALLVALVE'],
        [
          { id: 'BALLVALVE', name: 'Ball Valve' },
          { id: 'VALVE', name: 'Valve' }
        ],
        1
      ],
      [undefined, undefined, undefined, 0],
      [[], [], undefined, 0]
    )
    .it(
      'translate categories',
      (
        translateResult,
        categoriesKey,
        translateCategoriesResult,
        noOfCalls
      ) => {
        spyOn(
          (service as any).translateService,
          'selectTranslateObject'
        ).and.returnValue(of(translateResult));

        const categories = service.translateCategories(categoriesKey);

        expect(
          (service as any).translateService.selectTranslateObject
        ).toHaveBeenCalledTimes(noOfCalls);
        expect(categories).toEqual(translateCategoriesResult);
      }
    );

  it('setDisableManufacturers', () => {
    const expectedResult = [
      {
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Danfoss',
        productLineList: [
          {
            id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
            name: 'Danfoss',
            manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
          }
        ],
        categories: new Set<string>(['VALVE', 'BALLVALVE']),
        disabled: false
      },
      {
        id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        name: 'IMI Hydronic Engineering',
        productLineList: [
          {
            id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
            name: 'IMI Hydronic Engineering',
            manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
          }
        ],
        categories: new Set<string>(['BALANCINGVALVE']),
        disabled: true
      }
    ];
    service
      .setDisableManufacturers(
        FiltersComponentDataMocks.manufacturers,
        'BALLVALVE'
      )
      .subscribe(manufacturers => {
        expect(manufacturers).toEqual(expectedResult);
      });
  });

  it('setDisableManufacturers with empty categories', () => {
    service
      .setDisableManufacturers(
        [
          {
            id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
            name: 'IMI Hydronic Engineering',
            productLineList: [
              {
                id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
                name: 'IMI Hydronic Engineering',
                manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
              }
            ],
            categories: undefined,
            disabled: false
          }
        ],
        'VALVE'
      )
      .subscribe(manufacturers => {
        expect(manufacturers).toEqual([
          {
            id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
            name: 'IMI Hydronic Engineering',
            productLineList: [
              {
                id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
                name: 'IMI Hydronic Engineering',
                manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
              }
            ],
            categories: undefined,
            disabled: false
          }
        ]);
      });
  });

  using
    .cases(
      // first case from switch
      [
        FiltersComponentDataMocks.disabledDiameters,
        null,
        null,
        FiltersComponentDataMocks.ungroupedDiameters
      ],
      // second case from switch
      [
        FiltersComponentDataMocks.disabledDiameters,
        'VALVE',
        [],
        FiltersComponentDataMocks.activeDiameterWithValveCategory
      ],

      // third case from switch
      [
        FiltersComponentDataMocks.disabledDiameters,
        null,
        ['Belimo'],
        FiltersComponentDataMocks.activeDiameterWithValveCategory
      ],
      // fourth case from switch
      [
        FiltersComponentDataMocks.disabledDiameters,
        'VALVE',
        ['Belimo'],
        FiltersComponentDataMocks.activeDiameterWithValveCategory
      ]
    )
    .it(
      'setDisableDiameters',
      (
        diameters,
        selectedCategory,
        selectedManufacturers,
        expectedDiameters
      ) => {
        service
          .setDisableDiameters(
            diameters,
            selectedCategory,
            selectedManufacturers
          )
          .subscribe(actualDiameters => {
            expect(actualDiameters).toEqual(expectedDiameters);
          });
      }
    );
});
