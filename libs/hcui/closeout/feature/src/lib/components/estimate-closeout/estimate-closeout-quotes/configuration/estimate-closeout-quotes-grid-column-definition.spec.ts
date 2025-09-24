import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateCloseoutQuotesGridColumnDefinition } from './estimate-closeout-quotes-grid-column-definition';
import { ValidationRule } from 'devextreme/common';
import { ContactSelectCellTemplateComponent } from '@hcworkspace/shared-platform-mep-contacts-feature';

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
          allowEditing: true,
          width: '30%',
          validationRules: [
            { type: 'required', message: 'caption' },
          ] as ValidationRule[],          
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
          allowEditing: true,
          width: '15%',
          editCellTemplate: 'contactSelectTemplate',
          customCellTemplate: {
            templateName: 'contactSelectTemplate',
            component: ContactSelectCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'cost',
        expected: {
          dataField: 'cost',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'},    
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: true,
          validationRules: [
            { type: 'required', message: 'caption' },
            { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],     
        },
      },
      {
        propertyName: 'costAdjPercent',
        expected: {
          dataField: 'costAdjPercent',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'}, 
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          validationRules: [
            { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],     
        },
      },
      {
        propertyName: 'costAdjAmount',
        expected: {
          dataField: 'costAdjAmount',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'}, 
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowEditing: true,
          validationRules: [
            { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],       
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
          cssClass: 'read-only-cell',      
        },
      },
      {
        propertyName: 'tax',
        expected: {
          dataField: 'tax',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'}, 
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          validationRules: [
              { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],   
        },
      },
      {
        propertyName: 'overhead',
        expected: {
          dataField: 'overhead',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'}, 
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true, 
          validationRules: [
              { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],   
        },
      },
      {
        propertyName: 'markup',
        expected: {
          dataField: 'markup',
          dataType: 'number',
          alignment: 'left',
          cellTemplate: 'precisionTwoCell',
          editorOptions: { format: '#,##0.##'}, 
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,   
          validationRules: [
              { type: 'range', min: 0.00, message: 'caption' },
          ] as ValidationRule[],      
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
          cssClass: 'read-only-cell',      
        },
      },
      {
        propertyName: 'createdDate',
        expected: { 
          dataField: 'createdDate',
          dataType: 'date',
          caption: 'Created Date',
          visible: false,
          allowSorting: true,
          sortOrder: 'desc',
          sortIndex: 0,
          width: '0%'
        }
      }
     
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
