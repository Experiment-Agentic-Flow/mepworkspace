import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../templates/distributor-status-cell-template.component';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';

describe('DistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'distributorId',
        expected: {
          dataField: 'distributorId',
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          sortIndex: 0,
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'distributorAddress',
        expected: {
          dataField: 'distributorAddress',
        },
      },
      {
        propertyName: 'statusDate',
        expected: {
          dataType: 'datetime',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          customCellTemplate: {
            templateName: 'statusTemplate',
            component: DistributorStatusCellTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should set full address of the distributor', () => {
      const definitions = TestBed.inject(DistributorsGridColumnDefinition);

      expect(definitions.getDistributorAddress({ address1: 'address1', address2: 'address2' })).toEqual(
        'address1, address2'
      );
      expect(definitions.getDistributorAddress({ address1: 'address1' })).toEqual('address1');
    });
  });
});
