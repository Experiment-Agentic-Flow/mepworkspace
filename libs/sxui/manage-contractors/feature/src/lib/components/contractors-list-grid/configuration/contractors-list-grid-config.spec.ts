import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './contractors-list-grid-config';

describe('OrderListGridConfig', () => {
  beforeEach(() => {
    const contractorsListGridColumnDefinitionStub = MockService(ContractorsListGridColumnDefinition, {
      supplier: {
        columns: [{ dataField: 'branch' }, { dataField: 'address' }],
      },
      contractor: {
        columns: [{ dataField: 'contractorName' }, { dataField: 'user' }, { dataField: 'companyAddress' }],
      },
      relationship: {
        columns: [{ dataField: 'status' }, { dataField: 'statusDate' }, { dataField: 'priceColumn' }],
      },
      actionHeader: {
        columns: [{ dataField: 'actions' }],
      },
    });
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ContractorsListGridConfig,
        { provide: ContractorsListGridColumnDefinition, useFactory: () => contractorsListGridColumnDefinitionStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide right columns to the order list grid and right setup for pagination and searchPanel', () => {
    const dataFields = [
      'branch',
      'address',
      'contractorName',
      'user',
      'companyAddress',
      'status',
      'statusDate',
      'priceColumn',
      'actions'
    ];

    const config = TestBed.inject(ContractorsListGridConfig);
    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
