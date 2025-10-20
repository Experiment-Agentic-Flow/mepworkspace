import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { signal } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { AssemblyCategory, Region } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyDetailsGridConfig', () => {
  let regionService: RegionService;
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    regionService = MockService(RegionService);
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });

    const assemblyDetailsGridColumnDefinitionStub = MockService(AssemblyDetailsGridColumnDefinition, {
      quotedItem: {
        dataField: 'isQuotedItem',
      },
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
      },
      source: {
        dataField: 'source',
      },
    });
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyDetailsGridConfig,
        { provide: AssemblyDetailsGridColumnDefinition, useFactory: () => assemblyDetailsGridColumnDefinitionStub },
        { provide: RegionService, useValue: regionService },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
      ],
    });
  });

  describe('getGridOptions', () => {
    it('should provide the right columns to the grid including quotedItem if Assembly category is Designation', () => {
      const dataFields = [
        'isQuotedItem',
        'itemDescription',
        'size',
        'base',
        'quantity',
        'frequency',
        'catalogNumber',
        'manufacturerName',
        'installationType',
        'color',
        'material',
        'finish',
        'price',
        'labor',
        'source',
      ];
      const config = TestBed.inject(AssemblyDetailsGridConfig);

      const options = config.getGridOptions(AssemblyCategory.Designation);

      expect(options.columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(options.columns[index].dataField).toEqual(dataField);
      });
    });

    it('should provide the right columns to the grid not including quotedItem if Assembly category is Assembly', () => {
      const dataFields = [
        'itemDescription',
        'size',
        'base',
        'quantity',
        'frequency',
        'catalogNumber',
        'manufacturerName',
        'installationType',
        'color',
        'material',
        'finish',
        'price',
        'labor',
        'source',
      ];
      const config = TestBed.inject(AssemblyDetailsGridConfig);

      const options = config.getGridOptions(AssemblyCategory.Assembly);

      expect(options.columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(options.columns[index].dataField).toEqual(dataField);
      });
    });
  });

  [
    { region: 'UK', expected: '£' },
    { region: 'US', expected: '$' },
    { region: 'CA', expected: '$' },
  ].forEach((testCase) => {
    it('should set currency symbol for gridOptions', () => {
      jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region as Region);
      jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);
      const gridConfig = TestBed.inject(AssemblyDetailsGridConfig);

      const gridOptions = gridConfig.getGridOptions(AssemblyCategory.Assembly);

      expect(regionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith(testCase.region);
      expect(gridOptions.currencySymbol).toEqual(testCase.expected);
    });
  });
});
