import { TranslocoService } from '@jsverse/transloco';
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';
import { ContractorActionsCellTemplateComponent } from '../templates/contractor-actions-cell-template.component';
import { ContractorHeaderCustomCellTemplateComponent } from '../templates/contractor-header-custom-cell-template';
import { ContractorCustomCellTemplateComponent } from '../templates/contractor-custom-cell-template.component';
import { ContractorStatusDateCellTemplateComponent } from '../templates/contractor-status-date-cell-template.component';
import { ContractorStatusCellTemplateComponent } from '../templates/contractor-status-cell-template.component';
import { ContractorGroupHeaderCustomCellTemplateComponent } from '../templates/contractor-group-header-cell-template.component';

describe('ContractorsListGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        })
      ],
      providers: [
        ContractorsListGridColumnDefinition,
      ],
    });
  });

  describe('configure contractors list grid columns', () => {
    const cases = [
      {
        propertyName: 'supplier',
        expected: {
          name: 'groupHeaderSupplier',
          customHeaderCellTemplate: {
            templateName: 'customGroupHeaderCellTemplate',
            component: ContractorGroupHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'contractor',
        expected: {
          name: 'groupHeaderContractor',
          customHeaderCellTemplate: {
            templateName: 'customGroupHeaderCellTemplate',
            component: ContractorGroupHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'relationship',
        expected: {
          name: 'groupHeaderRelationship',
          customHeaderCellTemplate: {
            templateName: 'customGroupHeaderCellTemplate',
            component: ContractorGroupHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'branch',
        expected: {
          dataField: 'branch',
          sortOrder: 'asc',
          allowFiltering: true,
          filterType: 'exclude',
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'supplierAddress',
        expected: {
          dataField: 'address',
          name: 'address',
          filterType: 'exclude',
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'contractorName',
        expected: {
          dataField: 'contractorName',
          name: 'contractorName',
          filterType: 'exclude',
          allowFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'user',
        expected: {
          dataField: 'user',
          name: 'user',
          filterType: 'exclude',
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'companyAddress',
        expected: {
          dataField: 'companyAddress',
          name: 'companyAddress',
          filterType: 'exclude',
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          name: 'status',
          filterType: 'exclude',
          allowFiltering: true,
          customCellTemplate: {
            templateName: 'statusTemplate',
            component: ContractorStatusCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'statusDate',
        expected: {
          dataField: 'statusDate',
          name: 'statusDate',
          filterType: 'exclude',
          allowHeaderFiltering: false,
          customCellTemplate: {
            templateName: 'statusDateTemplate',
            component: ContractorStatusDateCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'priceColumn',
        expected: {
          dataField: 'priceColumn',
          name: 'priceColumn',
          filterType: 'exclude',
          allowFiltering: true,
          customCellTemplate: {
            templateName: 'customCellTemplate',
            component: ContractorCustomCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'actions',
        expected: {
          dataField: 'actions',
          name: 'actions',
          allowHeaderFiltering: false,
          allowSorting: false,
          customCellTemplate: {
            templateName: 'actionsTemplate',
            component: ContractorActionsCellTemplateComponent,
          },
          customHeaderCellTemplate: {
            templateName: 'headerCustomCellTemplate',
            component: ContractorHeaderCustomCellTemplateComponent,
          },
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(ContractorsListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('onSortingMethod', () => {
    const cases = [
      {
        value1: '2021-01-01T00:00:00Z',
        value2: '2021-01-02T00:00:00Z',
        expected: 1,
      },
      {
        value1: '2021-01-05T00:00:00Z',
        value2: '2021-01-02T00:00:00Z',
        expected: -1,
      },
      {
        value1: '2021-01-01T00:00:00Z',
        value2: '2021-01-01T00:00:00Z',
        expected: 0,
      }
    ];
    cases.forEach((testData) => {
      it(`should sort status data column`, () => {
        const component = TestBed.inject(ContractorsListGridColumnDefinition);

        expect(component.onSortingMethod(testData.value1, testData.value2)).toEqual(testData.expected);
      });
    });
  });
});