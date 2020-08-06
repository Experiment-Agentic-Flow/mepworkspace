/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { using } from 'jasmine-test-cases';

import { DataManagerService } from './data-manager.service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as List from './list.json';

fdescribe('DataManagerService', () => {
  let service: DataManagerService;
  const emptySet = new Set();
  const mockListProperties = [
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '64244675632499'
    },
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '642446756324'
    }
  ];

  const mockListPropertiesWithoutAProp = [
    {
      localization: 'string',
      discipline: 'Heating',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '64244675632499'
    }
  ];

  const mockListPropertiesWithEmptyProp = [
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: ''
    }
  ];

  const expectedSystemType = new Set();
  expectedSystemType.addUnique({ key: '11', name: 'Condensation pressure' });

  const expectedDiscipline = new Set();
  expectedDiscipline.addUnique({ key: '1', name: 'Heating' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ErrorHandlerService]
    });
    service = TestBed.get(DataManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  using
    .cases(['', 1, 0], [JSON.stringify(mockListProperties), 0, 1])
    .it('get Data', (returnValue, expectedHandleErrorCalls, expectedMapDataCalls) => {
      spyOn(JSON, 'stringify').and.returnValue(returnValue);
      spyOn((service as any).errorHandlerService, 'handleError');
      spyOn(service as any, 'mapData').and.callFake(() => {});
      service.getData();
      expect((service as any).mapData).toHaveBeenCalledTimes(expectedMapDataCalls);
      expect((service as any).errorHandlerService.handleError).toHaveBeenCalledTimes(expectedHandleErrorCalls);
    });

  using
    .cases(
      [777, 1, emptySet, emptySet],
      [null, 1, emptySet, emptySet],
      [[], 1, emptySet, emptySet],
      [['test'], 1, emptySet, emptySet],
      [mockListPropertiesWithoutAProp, 1, emptySet, emptySet],
      [mockListPropertiesWithEmptyProp, 1, emptySet, emptySet],
      [mockListProperties, 0, expectedDiscipline, expectedSystemType]
    )
    .it('map Data', (systemProperties, expectedHandleErrorCalls, expectedDisciplineList, expectedSystemTypeList) => {
      (service as any).systemProperties = systemProperties;

      spyOn((service as any).errorHandlerService, 'handleError');
      (service as any).mapData();
      expect((service as any).errorHandlerService.handleError).toHaveBeenCalledTimes(expectedHandleErrorCalls);
      expect((service as any).disciplineList).toEqual(expectedDisciplineList);
      expect((service as any).systemTypeList).toEqual(expectedSystemTypeList);
    });
});
