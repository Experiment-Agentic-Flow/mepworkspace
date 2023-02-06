import { TranslocoService } from '@ngneat/transloco';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { keyOptions, propertyNameOptions } from '@hcworkspace/sxui/manage-contractors/model';

describe('ContractorsListGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ContractorsListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure contractors list grid columns', () => {
    const cases = [
      {
        propertyName: 'branch',
        expected: {
          dataField: 'branch',
          name: 'branch',
        },
      },
      {
        propertyName: 'address',
        expected: {
          dataField: 'address',
          name: 'address',
        },
      },
      {
        propertyName: 'contractorName',
        expected: {
          dataField: 'contractorName',
          name: 'contractorName',
        },
      },
      {
        propertyName: 'user',
        expected: {
          dataField: 'user',
          name: 'user',
        },
      },
      {
        propertyName: 'companyAddress',
        expected: {
          dataField: 'companyAddress',
          name: 'companyAddress',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          name: 'status',
        },
      },
      {
        propertyName: 'statusDate',
        expected: {
          dataField: 'statusDate',
          name: 'statusDate',
        },
      },
      {
        propertyName: 'priceColumn',
        expected: {
          dataField: 'priceColumn',
          name: 'priceColumn',
        },
      },
      {
        propertyName: 'actions',
        expected: {
          dataField: 'actions',
          name: 'actions',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(ContractorsListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          const k = key as keyof keyOptions;
          const propertyName = testData.propertyName as keyof propertyNameOptions;
          expect(definitions[propertyName][k]).toEqual(testData.expected[k]);
        });
      });
    });
  });

  describe('statusDate sorting', () => {
    const value1 = new Date('2012-04-30T02:15:12.356Z');
    const value2 = new Date('2013-04-30T02:15:12.356Z');
    const value3 = new Date('2012-04-30T02:15:12.356Z');

    it(`should sort the date in ascending`, () => {
      const definitions = TestBed.inject(ContractorsListGridColumnDefinition);
      const result = definitions.statusDate.sortingMethod(value1, value2);
      expect(result).toEqual(1);
    });

    it(`should sort the date in descending`, () => {
      const definitions = TestBed.inject(ContractorsListGridColumnDefinition);
      const result = definitions.statusDate.sortingMethod(value2, value3);
      expect(result).toEqual(-1);
    });

    it(`should sort the date`, () => {
      const definitions = TestBed.inject(ContractorsListGridColumnDefinition);
      const result = definitions.statusDate.sortingMethod(value1, value3);
      expect(result).toEqual(0);
    });
  });
});
