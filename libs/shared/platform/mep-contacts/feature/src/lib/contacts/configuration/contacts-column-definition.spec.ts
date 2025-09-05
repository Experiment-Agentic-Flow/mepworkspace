import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ContactsColumnDefinition } from './contacts-column-definition';

describe('ContactsColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        ContactsColumnDefinition,
      ],
    });
  });

  it('should create', inject([ContactsColumnDefinition], (service: ContactsColumnDefinition) => {
    expect(service).toBeTruthy();
  }));

  const cases = [
    {
      propertyName: 'name',
      expected: {
        dataField: 'name',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
        sortOrder: 'asc',
        width: '33%',
        calculateCellValue: () => 'calculateCellValue',
      },
    },
    {
      propertyName: 'email',
      expected: {
        dataField: 'email',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
        width: '33%',
      },
    },
    {
      propertyName: 'company',
      expected: {
        dataField: 'company',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
        width: '33%',
      },
    },
  ];
  cases.forEach((testData) => {
    it(`should provide the ${testData.propertyName} column`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(ContactsColumnDefinition);

      Object.keys(testData.expected).forEach((key) => {
        if (key !== 'calculateCellValue') {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        }
      });
    });

    it(`should return the values ordered by name`, () => {
      const definitions = TestBed.inject(ContactsColumnDefinition);

      expect(definitions['name'].sortOrder).toEqual('asc');
    });

    it(`should return the right value for calculateCellValue`, () => {
      const definitions = TestBed.inject(ContactsColumnDefinition);

      expect(definitions['name'].calculateCellValue({ firstName: 'test', lastName: 'test' })).toEqual('test test');
    });

    it(`calculateCellValue should not throw for undefined rowData property value`, () => {
      const definition = TestBed.inject(ContactsColumnDefinition);

      expect(() => {
        definition.name.calculateCellValue({});
      }).not.toThrow();
    });
  });
});
