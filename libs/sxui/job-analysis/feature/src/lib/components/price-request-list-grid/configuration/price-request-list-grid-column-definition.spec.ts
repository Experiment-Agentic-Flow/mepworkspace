import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { PriceRequestListGridColumnDefinition } from "./price-request-list-grid-column-definition";
import { DistributorPriceItemCellTemplateComponent } from "../templates/distributor-price-item-cell-template.component";
import { DistributorPriceAltCellTemplateComponent } from "../templates/distributor-price-alt-cell-template.component";

describe('PriceRequestListGridColumnDefinition', () => {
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
        TranslocoLocaleModule
      ],
      providers: [
        PriceRequestListGridColumnDefinition,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('configure price request list grid columns', () => {
    const cases = [
      {
        propertyName: 'job',
        expected: {
          dataField: 'job',
          name: 'groupHeaderJob',
        },
      },
      {
        propertyName: 'id',
        expected: {
          dataField: 'id',
          name: 'id',
          allowGrouping: true,
          allowFiltering: true,
          filterType: 'exclude',
          allowSorting: true,
          sortOrder: 'asc',
          allowHeaderFiltering: false
        }
      },
      {
        propertyName: 'branch',
        expected: {
          dataField: 'branch',
          name: 'branch',
          allowGrouping: true,
          allowFiltering: true,
          filterType: 'exclude',
          allowSorting: true,
          allowHeaderFiltering: true
        },
      },
      {
        propertyName: 'requestType',
        expected: {
          dataField: 'requestType',
          name: 'requestType',
          allowGrouping: true,
          allowFiltering: true,
          filterType: 'exclude',
          allowSorting: true,
          allowHeaderFiltering: true
        },
      },
      {
        propertyName: 'requested',
        expected: {
          dataField: 'requested',
          dataType: 'date',
          name: 'requested',
          allowGrouping: true,
          allowFiltering: true,
          selectedFilterOperation: 'between',
          allowSorting: true,
          allowHeaderFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'contractor',
        expected: {
          dataField: 'contractor',
          name: 'contractor',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'requestedBy',
        expected: {
          dataField: 'requestedBy',
          name: 'requestedBy',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'priceColumn',
        expected: {
          dataField: 'priceColumn',
          name: 'priceColumn',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: true,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'items',
        expected: {
          dataField: 'items',
          name: 'items',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: false,
          filterType: 'exclude',
        },
      },
      {
        propertyName: 'distributorPrice',
        expected: {
          dataField: 'distributorPrice',
          name: 'groupHeaderDistributorPrice',
        },
      },
      {
        propertyName: 'mainItem',
        expected: {
          dataField: 'mainItem',
          name: 'mainItem',
          filterType: 'exclude',
          selectedFilterOperation: 'between',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'distributorPriceItemTemplate',
            component: DistributorPriceItemCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'noPrice',
        expected: {
          dataField: 'noPrice',
          name: 'noPrice',
          filterType: 'exclude',
          selectedFilterOperation: 'between',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'distributorPriceItemTemplate',
            component: DistributorPriceItemCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'noMatch',
        expected: {
          dataField: 'noMatch',
          name: 'noMatch',
          filterType: 'exclude',
          selectedFilterOperation: 'between',
          allowGrouping: true,
          allowFiltering: true,
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'distributorPriceItemTemplate',
            component: DistributorPriceItemCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'alt',
        expected: {
          dataField: 'alt',
          name: 'alt',
          customCellTemplate: {
            templateName: 'distributorPriceAltTemplate',
            component: DistributorPriceAltCellTemplateComponent,
          },
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => 'caption' as any;

        const definitions = TestBed.inject(PriceRequestListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
