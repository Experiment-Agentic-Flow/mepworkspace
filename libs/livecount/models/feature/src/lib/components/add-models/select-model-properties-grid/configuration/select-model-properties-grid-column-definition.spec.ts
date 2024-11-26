import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';
import { SelectModelPropertiesColumnDefinition } from './select-model-properties-grid-column-definition';
import { SelectModelPropertiesRowSelectorCellTemplate } from './select-model-properties-row-selector-cell-template/select-model-properties-row-selector-cell-template';

describe('SelectModelPropertiesColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        SelectModelPropertiesColumnDefinition,
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'selection',
        expected: {
          type: 'selection',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'rowSelectTemplate',
            component: SelectModelPropertiesRowSelectorCellTemplate
          },
          cssClass: 'large-checkbox',
          width: '10%'
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: false,
          cssClass: 'read-only-cell',
          width: '35%',
        },
      },
      {
        propertyName: 'setName',
        expected: {
          dataField: 'setName',
          alignment: 'left',
          allowSorting: false,
          cssClass: 'read-only-cell',
          width: '35%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SelectModelPropertiesColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
