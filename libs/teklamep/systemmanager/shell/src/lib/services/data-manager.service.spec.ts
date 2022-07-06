/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import '@angular/localize/init';

import { TestBed } from '@angular/core/testing';
import { using } from 'jasmine-test-cases';

import { DataManagerService } from './data-manager.service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SystemManagerRequestController } from '../system-manager-controllers/system-manager-request.controller';
import {
  ReceiveMessageHandlerMock,
  SystemManagerRequestControllerMock,
} from '../system-manager-controllers/system-manager.controllers.mocks';

describe('DataManagerService', () => {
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
      systemCode: '64244675632499',
    },
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '642446756324',
    },
  ];

  const mockListPropertiesWithoutAProp = [
    {
      localization: 'string',
      discipline: 'Heating',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '64244675632499',
    },
  ];

  const mockListPropertiesWithEmptyProp = [
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: '',
      systemCode: '64244675632499',
    },
  ];

  const mockListPropertiesWithSpacesInProp = [
    {
      localization: 'string',
      discipline: '  ',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: '     ',
      systemCode: '64244675632499',
    },
  ];

  const mockListPropertiesWithEmptySysCode = [
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '',
    },
  ];

  const mockListPropertiesWithSpacesInSysCode = [
    {
      localization: 'string',
      discipline: 'Heating',
      disciplineKey: '1',
      systemKey: '11',
      systemType: 'Condensation pressure',
      systemName: 'Condensation pressure 1',
      systemCode: '    ',
    },
  ];

  const mockListWithoutNamesAndCodes = [
    {
      localization: 'string',
      discipline: 'Empty',
      disciplineKey: '13',
      systemKey: '13',
      systemType: 'Empty',
    },
    {
      localization: 'string',
      discipline: 'Empty',
      disciplineKey: '13',
      systemKey: '13',
      systemType: 'Empty',
      systemName: ' ',
      systemCode: '',
    },
  ];

  const expectedDiscipline = new Set();
  expectedDiscipline.addUnique({ key: '1', name: 'Heating' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ErrorHandlerService,
        { provide: ReceiveMessageHandler, useClass: ReceiveMessageHandlerMock },
        { provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock },
      ],
    });
    service = TestBed.inject(DataManagerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  using
    .cases(
      [undefined, '', 1, 0],
      [JSON.stringify(mockListProperties), undefined, 0, 1],
      [JSON.stringify(mockListWithoutNamesAndCodes), undefined, 0, 1],
      [undefined, JSON.stringify(mockListProperties), 0, 1]
    )
    .it('get Data', (dataString, returnValue, expectedHandleErrorCalls, expectedMapDataCalls) => {
      spyOn((service as any).controller, 'getSystemProperties').and.returnValue(dataString);
      spyOn(JSON, 'stringify').and.returnValue(returnValue);
      spyOn((service as any).errorHandlerService, 'handleError');
      spyOn(service as any, 'mapData').and.callFake(() => {});

      service.getData();

      expect((service as any).mapData).toHaveBeenCalledTimes(expectedMapDataCalls);
      expect((service as any).errorHandlerService.handleError).toHaveBeenCalledTimes(expectedHandleErrorCalls);
    });

  using
    .cases(
      [777, 1, emptySet],
      [null, 1, emptySet],
      [[], 1, emptySet],
      [['test'], 1, emptySet],
      [mockListPropertiesWithoutAProp, 1, emptySet],
      [mockListPropertiesWithEmptyProp, 1, emptySet],
      [mockListPropertiesWithSpacesInProp, 1, emptySet],
      [mockListPropertiesWithEmptySysCode, 0, expectedDiscipline],
      [mockListPropertiesWithSpacesInSysCode, 0, expectedDiscipline],
      [mockListProperties, 0, expectedDiscipline],
      [
        [
          ...mockListProperties,
          {
            localization: 'string',
            discipline: 'Ventilation',
            disciplineKey: 'V',
            systemKey: '11',
            systemType: 'Condensation pressure',
            systemName: 'Condensation pressure 1',
            systemCode: '64244675632499',
          },
        ],
        0,
        expectedDiscipline,
      ]
    )
    .it('map Data', (systemProperties, expectedHandleErrorCalls, expectedDisciplineList) => {
      (service as any).systemProperties = systemProperties;

      spyOn((service as any).errorHandlerService, 'handleError');

      (service as any).mapData();

      expect((service as any).errorHandlerService.handleError).toHaveBeenCalledTimes(expectedHandleErrorCalls);
      expect((service as any).disciplineList).toEqual(expectedDisciplineList);
    });

  using.cases(['1', 1], ['0', 0]).it('filterSystemTypes', (disciplineKey, noInList) => {
    (service as any).systemProperties = mockListProperties;

    const filterdList = service.filterSystemTypes(disciplineKey);

    expect(filterdList.length).toBe(noInList);
  });

  using.cases(['11', 2], ['0', 0]).it('filterSystemNameCodes', (systemKey, noInList) => {
    (service as any).systemProperties = mockListProperties;

    const filterdList = service.filterSystemNameCodes(systemKey);

    expect(filterdList.length).toBe(noInList);
  });

  it('sendData', () => {
    spyOn(JSON, 'stringify').and.returnValue('');
    (service as any).systemProperties = mockListProperties;

    service.getJSONDataAsString();
    expect(JSON.stringify).toHaveBeenCalledTimes(1);
  });

  using
    .cases([undefined, undefined, undefined, 1], [{ key: 'key', name: 'name', code: 'code' }, '11', '1', 2])
    .it('createSystemProperty', (listProperty, systemKey, disciplineKey, noOfSystemProperties) => {
      (service as any).systemProperties = [
        {
          localization: 'string',
          discipline: 'Heating',
          disciplineKey: '1',
          systemKey: '11',
          systemType: 'Condensation pressure',
          systemName: 'Condensation pressure 1',
          systemCode: '64244675632499',
        },
      ];

      service.createSystemProperty(listProperty, systemKey, disciplineKey);

      expect((service as any).systemProperties.length).toBe(noOfSystemProperties);
    });

  it('updateSystemProperty with undefined input', () => {
    (service as any).systemProperties = mockListProperties;

    service.updateSystemProperty(undefined, undefined, undefined, undefined);

    expect((service as any).systemProperties).toEqual(mockListProperties);
  });

  using
    .cases([
      { name: 'Condensation pressure 1', code: '642446756324' },
      { name: 'Condensation 1', code: '6424' },
      '11',
      '1',
      {
        discipline: 'Heating',
        disciplineKey: '1',
        localization: 'string',
        systemCode: '6424',
        systemKey: '11',
        systemName: 'Condensation 1',
        systemType: 'Condensation pressure',
      },
    ])
    .it('updateSystemProperty with valid input', (oldlistProperty, listProperty, systemKey, disciplineKey, result) => {
      (service as any).systemProperties = mockListProperties;

      service.updateSystemProperty(oldlistProperty, listProperty, systemKey, disciplineKey);

      expect((service as any).systemProperties.find((s) => s.systemName === listProperty.name)).toEqual(result);
    });

  it('deleteSystemProperty with undefined input', () => {
    (service as any).systemProperties = mockListProperties;

    service.deleteSystemProperty(undefined, undefined, undefined);

    expect((service as any).systemProperties).toEqual(mockListProperties);
  });

  it('deleteSystemProperty with valid input', () => {
    (service as any).systemProperties = [
      {
        localization: 'string',
        discipline: 'Heating',
        disciplineKey: '1',
        systemKey: '11',
        systemType: 'Condensation pressure',
        systemName: 'Condensation pressure 1',
        systemCode: '64244675632499',
      },
      {
        localization: 'string',
        discipline: 'Heating',
        disciplineKey: '1',
        systemKey: '11',
        systemType: 'Condensation pressure',
        systemName: 'Condensation pressure 1',
        systemCode: '642446756324',
      },
    ];

    service.deleteSystemProperty({ key: '11', name: 'Condensation pressure 1', code: '642446756324' }, '11', '1');

    expect((service as any).systemProperties.find((s) => s.systemCode === '642446756324')).toBeUndefined();
  });

  it('Get selected discipline test', () => {
    const expectedSelectedDiscipline = 'Heating';
    spyOn((service as any).controller, 'getSelectedDicipline').and.returnValue(expectedSelectedDiscipline);

    const resultSelectedDiscipline = service.getSelectedDiscipline();

    expect(resultSelectedDiscipline).toBe(expectedSelectedDiscipline);
  });

  it('Get selected discipline test - controller throws exception', () => {
    const expectedSelectedDiscipline = undefined;
    spyOn((service as any).controller, 'getSelectedDicipline').and.throwError(undefined);

    const resultSelectedDiscipline = service.getSelectedDiscipline();

    expect(resultSelectedDiscipline).toBe(expectedSelectedDiscipline);
  });

  it('Get access token test', () => {
    const expectedAccessToken = 'eyAfeyxc6JfQSJyiu677DFhhfgd465jfd';
    spyOn((service as any).controller, 'getAccessToken').and.returnValue(expectedAccessToken);

    const resultAccessToken = service.getAccessToken();

    expect(resultAccessToken).toBe(expectedAccessToken);
  });

  it('Get access token test - controller throws exception', () => {
    const expectedAccessToken = undefined;
    spyOn((service as any).controller, 'getAccessToken').and.throwError(undefined);

    const resultAccessToken = service.getAccessToken();

    expect(resultAccessToken).toBe(expectedAccessToken);
  });

  it('Get consent test', () => {
    const expectedConsent = 'true';
    spyOn((service as any).controller, 'getConsent').and.returnValue(expectedConsent);

    const resultConsent = service.getConsent();

    expect(resultConsent).toBe(expectedConsent);
  });

  it('Get aconsent test - controller throws exception', () => {
    const expectedConsent = undefined;
    spyOn((service as any).controller, 'getConsent').and.throwError(undefined);

    const resultConsent = service.getConsent();

    expect(resultConsent).toBe(expectedConsent);
  });
});
