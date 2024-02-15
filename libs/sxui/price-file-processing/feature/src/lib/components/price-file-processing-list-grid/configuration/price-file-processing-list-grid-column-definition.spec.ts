import { TranslocoService } from '@ngneat/transloco';
import { PriceFileProcessingListGridColumnDefinition } from './price-file-processing-list-grid-column-definition';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { PriceFileProcessingHeaderCustomCellTemplateComponent } from '../templates/price-file-processing-header-custom-cell-template';
import { PriceFileProcessingDateCellTemplateComponent } from '../templates/price-file-processing-date-cell-template.component';
import { PriceFileProcessingCustomCellTemplateComponent } from '../templates/price-file-processing-custom-cell-template.component';
import { ProcessedItemsTemplateComponent } from '../templates/processed-items-cell-template.component';
import { PriceFileProcessingStatusCellTemplateComponent } from '../templates/price-file-processing-status-cell-template.component';
import { PriceFileProcessingActionsCellTemplateComponent } from '../templates/price-file-processing-actions-cell-template.component';

describe('PriceListProcessingListGridColumnDefinition', () => {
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
        PriceFileProcessingListGridColumnDefinition,
      ],
    });
  });

  describe('configure price file processing list grid columns', () => {
    const cases = [
      {
        propertyName: 'dateProcessed',
        expected: {
          dataField: 'dateProcessed',
          dataType: 'date',
          name: 'processedOn',
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'dateTemplate',
            component: PriceFileProcessingDateCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'distributorBranch',
        expected: {
          dataField: 'distributorBranch',
          filterType: 'exclude',
          name: 'distributorBranch',
          minWidth: 190,
          allowHeaderFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: PriceFileProcessingCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'fileName',
        expected: {
          dataField: 'fileName',
          name: 'fileName',
          filterType: 'exclude',
          minWidth: 150,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: PriceFileProcessingCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'source',
        expected: {
          dataField: 'source',
          name: 'source',
          allowFiltering: true,
          filterType: 'exclude',
          minWidth: 150,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: PriceFileProcessingCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'totalItems',
        expected: {
          dataField: 'totalItems',
          name: 'totalItems',
          filterType: 'exclude',
          minWidth: 150,
          alignment: 'left',
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: PriceFileProcessingCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'processedItems',
        expected: {
          dataField: 'processedItems',
          name: 'processedItems',
          filterType: 'exclude',
          minWidth: 120,
          alignment: 'left',
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'ProcessedItemsTemplate',
            component: ProcessedItemsTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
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
            component: PriceFileProcessingStatusCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'action',
        expected: {
          dataField: 'hasPriceAlerts',
          name: 'action',
          filterType: 'exclude',
          minWidth: 100,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'actionsTemplate',
            component: PriceFileProcessingActionsCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: PriceFileProcessingHeaderCustomCellTemplateComponent,
          },
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(PriceFileProcessingListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
