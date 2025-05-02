import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { EstimateCloseoutQuotesGridColumnDefinition } from './estimate-closeout-quotes-grid-column-definition';

describe('EstimateCloseoutQuotesGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        EstimateCloseoutQuotesGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  describe('configure quotes columns', () => {
    const cases = [
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',        
          allowSorting: false,
          allowFiltering: false,
          width: '30%',
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
          width: '15%',
        },
      },
      {
        propertyName: 'cost',
        expected: {
          dataField: 'cost',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'costAdjPercent',
        expected: {
          dataField: 'costAdjPercent',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'costAdjAmount',
        expected: {
          dataField: 'costAdjAmount',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'netCost',
        expected: {
          dataField: 'netCost',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'tax',
        expected: {
          dataField: 'tax',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'overhead',
        expected: {
          dataField: 'overhead',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'markup',
        expected: {
          dataField: 'markup',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '6%',
        },
      },
      {
        propertyName: 'total',
        expected: {
          dataField: 'total',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: false,      
          width: '10%',
        },
      },
     
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(EstimateCloseoutQuotesGridColumnDefinition  );

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
