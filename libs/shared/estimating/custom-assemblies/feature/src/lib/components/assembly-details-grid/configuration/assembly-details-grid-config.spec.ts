import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './assembly-details-grid-config';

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
    })

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyDetailsGridConfig,
        { provide: AssemblyDetailsGridColumnDefinition, useFactory: () => assemblyDetailsGridColumnDefinitionStub },
      ],
    });
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['itemDescription', 'size', 'base', 'quantity', 'frequency', 'catalogNumber', 'manufacturerName', 'installationType', 'color', 'material', 'finish'];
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
});
