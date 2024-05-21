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
      baseOld: {
        dataField: 'base',
      },
      quantity: {
        dataField: 'quantity',
      },
      quantityOld: {
        dataField: 'quantity',
      },
      frequency: {
        dataField: 'frequency',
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
    const dataFields = ['itemDescription', 'size', 'base', 'quantity'];
    const config = TestBed.inject(AssemblyDetailsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right columns to the new grid', () => {
    const dataFields = ['itemDescription', 'size', 'base', 'quantity', 'frequency'];
    const config = TestBed.inject(AssemblyDetailsGridConfig);

    expect(config.optionsNew.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.optionsNew.columns[index].dataField).toEqual(dataField);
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
