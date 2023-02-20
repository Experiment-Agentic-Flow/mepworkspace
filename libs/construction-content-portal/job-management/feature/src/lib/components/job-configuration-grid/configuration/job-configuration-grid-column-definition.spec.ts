import { TranslocoService } from '@ngneat/transloco';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { keyOptions, propertyNameOptions } from '@hcworkspace/sxui/manage-contractors/model';
import { JobConfigurationGridColumnDefinition } from './job-configuration-grid-column-definition';

describe('JobConfigurationGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        JobConfigurationGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure job config grid columns', () => {
    const cases = [
      {
        propertyName: 'importedFileHeader',
        expected: {
          dataField: 'importedFileHeader',
          name: 'importedFileHeader',
        },
      },
      {
        propertyName: 'mappedTo',
        expected: {
          dataField: 'mappedTo',
          name: 'mappedTo',
        },
      },
      {
        propertyName: 'businessRule',
        expected: {
          dataField: 'businessRule',
          name: 'businessRule',
        },
      },
      {
        propertyName: 'notes',
        expected: {
          dataField: 'notes',
          name: 'notes',
        },
      },
      {
        propertyName: 'mapStatus',
        expected: {
          dataField: 'mapStatus',
          name: 'mapStatus',
        },
      },
      {
        propertyName: 'approvalStatus',
        expected: {
          dataField: 'approvalStatus',
          name: 'approvalStatus',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(JobConfigurationGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          const k = key as keyof keyOptions;
          const propertyName = testData.propertyName as keyof propertyNameOptions;
          expect(definitions[propertyName][k]).toEqual(testData.expected[k]);
        });
      });
    });
  });

  describe('approval status sorting', () => {
    it(`should not sort approval status column`, () => {
      const definitions = TestBed.inject(JobConfigurationGridColumnDefinition);
      const result = definitions.approvalStatus.allowSorting;
      expect(result).toBeFalsy();
    });
  });
  
});
