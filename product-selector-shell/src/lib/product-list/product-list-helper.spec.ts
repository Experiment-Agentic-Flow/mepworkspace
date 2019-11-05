/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ProductListHelper } from './product-list-helper';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductListHelperMocks } from './product-list-helper.mocks';

describe('ProductListHelper', () => {
  let dataService: DataAccessMsdsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: ''
        }
      ]
    }).compileComponents();
    dataService = TestBed.get(DataAccessMsdsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('parseEntities without manufacturer list', () => {
    const result = ProductListHelper.parseEntities(
      [ProductListHelperMocks.componentResultsWithData],
      undefined,
      dataService
    );
    expect(result).toEqual(
      ProductListHelperMocks.expectedResultForComponentResultsWithData
    );
  });

  it('parseEntities with manufacturer list', () => {
    const result = ProductListHelper.parseEntities(
      ProductListHelperMocks.manufacturerQueryResult,
      [
        {
          name: 'Danfoss',
          id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
          productLineList: []
        },
        {
          name: 'IMI Hydronic Engineering',
          id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
          productLineList: []
        }
      ],
      dataService
    );
    expect(result).toEqual(
      ProductListHelperMocks.expectedResultForManufacturerQueryResult
    );
  });
});
