import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { JobConfigurationGridColumnDefinition } from './job-configuration-grid-column-definition';
import { JobConfigurationGridConfig } from './job-configuration-grid-config';

describe('ContractorsListGridConfig', () => {
  beforeEach(() => {
    const jobConfigGridColumnDefinitionStub = MockService(JobConfigurationGridColumnDefinition, {
      importedFileHeader: { dataField: 'importedFileHeader' },
      mappedTo: { dataField: 'mappedTo' },
      businessRule: { dataField: 'businessRule' },
      notes: { dataField: 'notes' },
      mapStatus: { dataField: 'mapStatus' },
      approvalStatus: { dataField: 'approvalStatus' }
    });
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        JobConfigurationGridConfig,
        { provide: JobConfigurationGridColumnDefinition, useFactory: () => jobConfigGridColumnDefinitionStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide right columns to the manage contractors list grid', () => {
    const dataFields = [
      'importedFileHeader',
      'mappedTo',
      'businessRule',
      'notes',
      'mapStatus',
      'approvalStatus'
    ];

    const config = TestBed.inject(JobConfigurationGridConfig);
    const options = config.getGridOptions();
    expect(options.columns.length).toEqual(dataFields.length);
    options.columns.forEach((col: any, i) => {
      expect(dataFields[i]).toEqual(col.dataField);
    });
  });
});
