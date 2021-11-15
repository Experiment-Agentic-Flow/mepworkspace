import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../../distributors-grid/templates/distributor-status-cell-template.component';
import { AddDistributorGridColumnDefinition } from './add-distributor-grid-column-definition';

describe('AddDistributorGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AddDistributorGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          sortIndex: 0,
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'distributorId',
        expected: {
          dataField: 'distributorId',
        },
      },
      {
        propertyName: 'distributorAddress',
        expected: {
          dataField: 'distributorAddress',
        },
      },
      {
        propertyName: 'distance',
        expected: {
          dataField: 'distance',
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

        const definitions = TestBed.inject(AddDistributorGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  it('should set full address of the distributor', () => {
    const definitions = TestBed.inject(AddDistributorGridColumnDefinition);

    expect(definitions.getDistributorAddress({ address1: 'address1', address2: 'address2' })).toEqual(
      'address1, address2'
    );
    expect(definitions.getDistributorAddress({ address1: 'address1' })).toEqual('address1');
  });
});
