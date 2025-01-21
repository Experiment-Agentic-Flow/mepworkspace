import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { signal } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyDetailsGridConfig', () => {
  beforeEach(() => {
    const assemblyDetailsGridColumnDefinitionStub = MockService(AssemblyDetailsGridColumnDefinition, {
      itemDescription: {
        dataField: 'itemDescription',
      },
      size: {
        dataField: 'size',
      },
      base: {
        dataField: 'base',
      },
      quantity: {
        dataField: 'quantity',
      },
      frequency: {
        dataField: 'frequency',
      },
      catalogNumber: {
        dataField: 'catalogNumber',
      },
      manufacturerName: {
        dataField: 'manufacturerName',
      },
      installationType: {
        dataField: 'installationType',
      },
      color: {
        dataField: 'color',
      },
      material: {
        dataField: 'material',
      },
      finish: {
        dataField: 'finish',
      },
      totalPrice: {
        dataField: 'price',
      },
      totalLabor: {
        dataField: 'labor',
      }
    })
    const regionService = MockService(RegionService);
    const applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region)
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyDetailsGridConfig,
        { provide: AssemblyDetailsGridColumnDefinition, useFactory: () => assemblyDetailsGridColumnDefinitionStub },
        { provide: RegionService, useFactory: () => regionService },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
      ],
    });
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['itemDescription', 'size', 'base', 'quantity', 'frequency', 'catalogNumber', 'manufacturerName', 'installationType', 'color', 'material', 'finish','price', 'labor'];
    const config = TestBed.inject(AssemblyDetailsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });

  [
    { region: "UK", expected: '£' },
    { region: "US", expected: '$' },
    { region: 'CA', expected: '$' },
  ].forEach((testCase) => {
  it('should set currency symbol for gridOptions', () => {
    const regionService = TestBed.inject(RegionService);
    const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);

    jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region as Region)
    jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);
    const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);
    expect(regionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith(testCase.region);
    expect(gridConfig.getGridOptions().currencySymbol).toEqual(testCase.expected);
  });
})});
