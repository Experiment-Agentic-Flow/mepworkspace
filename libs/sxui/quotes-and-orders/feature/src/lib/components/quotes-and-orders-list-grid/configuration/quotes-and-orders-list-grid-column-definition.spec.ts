import { TranslocoService } from '@ngneat/transloco';
import { QuotesAndOrdersListGridColumnDefinition } from './quotes-and-orders-list-grid-column-definition';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { QuotesAndOrdersCustomCellTemplateComponent } from '../templates/quotes-and-orders-custom-cell-template.component';
import { QuotesAndOrdersHeaderCustomCellTemplateComponent } from '../templates/quotes-and-orders-header-custom-cell-template';
import { QuotesAndOrdersDateCellTemplateComponent } from '../templates/quotes-and-orders-date-cell-template.component';
import { QuotesAndOrdersStatusCellTemplateComponent } from '../templates/quotes-and-orders-status-cell-template.component';
import { QuotesAndOrdersActionsCellTemplateComponent } from '../templates/quotes-and-orders-actions-cell-template.component';

describe('QuotesAndOrdersListGridColumnDefinition', () => {
  beforeEach(() => {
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
        QuotesAndOrdersListGridColumnDefinition,
      ],
    });
  });

  describe('configure quotes and orders list grid columns', () => {
    const cases = [
      {
        propertyName: 'requestId',
        expected: {
          dataField: 'requestId',
          name: 'requestId',
          sortOrder: 'asc',
          filterType: 'exclude',
          minWidth: 150,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'requestType',
        expected: {
          dataField: 'requestType',
          name: 'requestType',
          filterType: 'exclude',
          minWidth: 160,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'distributorBranch',
        expected: {
          dataField: 'distributorBranch',
          name: 'distributorBranch',
          filterType: 'exclude',
          minWidth: 190,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'contractor',
        expected: {
          dataField: 'contractor',
          name: 'contractor',
          filterType: 'exclude',
          minWidth: 150,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'needByDate',
        expected: {
          dataField: 'needByDate',
          dataType: 'date',
          name: 'needByDate',
          filterType: 'exclude',
          minWidth: 170,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'dateTemplate',
            component: QuotesAndOrdersDateCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'shipTo',
        expected: {
          dataField: 'shipTo',
          name: 'shipTo',
          filterType: 'exclude',
          minWidth: 150,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'lineCount',
        expected: {
          dataField: 'lineCount',
          name: 'lineCount',
          filterType: 'exclude',
          alignment: 'right',
          minWidth: 150,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'totalCost',
        expected: {
          dataField: 'totalCost',
          name: 'totalCost',
          filterType: 'exclude',
          alignment: 'right',
          minWidth: 130,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'submittedOn',
        expected: {
          dataField: 'submittedOn',
          name: 'submittedOn',
          filterType: 'exclude',
          alignment: 'right',
          minWidth: 150,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'dateTemplate',
            component: QuotesAndOrdersDateCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'submittedBy',
        expected: {
          dataField: 'submittedBy',
          name: 'submittedBy',
          filterType: 'exclude',
          minWidth: 170,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: QuotesAndOrdersCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          name: 'status',
          filterType: 'exclude',
          minWidth: 150,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'statusCellTemplate',
            component: QuotesAndOrdersStatusCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'action',
        expected: {
          dataField: 'action',
          name: 'action',
          filterType: 'exclude',
          minWidth: 100,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'actionsTemplate',
            component: QuotesAndOrdersActionsCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
          },
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(QuotesAndOrdersListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});