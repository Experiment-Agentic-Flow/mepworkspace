import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffAutoFittingsGridColumnDefinition } from './takeoff-auto-fittings-preview-grid-column-definition';

describe('TakeoffAutoFittingsGridColumnDefinition', () => {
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
        TakeoffAutoFittingsGridColumnDefinition,
      ],
    });
  });

  it('should create', inject(
    [TakeoffAutoFittingsGridColumnDefinition],
    (service: TakeoffAutoFittingsGridColumnDefinition) => {
      expect(service).toBeTruthy();
    }
  ));

  const cases = [
    {
      propertyName: 'description',
      expected: {
        alignment: 'left',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        dataField: 'itemDescription',
        minWidth: 70,
        width: '65%',
        id: 'takeoffAutoFittingsDescription',
      },
    },
    {
      propertyName: 'size',
      expected: {
        alignment: 'right',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        dataField: 'sizeString',
        width: '15%',
        id: 'takeoffAutoFittingsSize',
      },
    },
    {
      propertyName: 'quantity',
      expected: {
        alignment: 'left',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        dataField: 'quantity',
        width: '20%',
        id: 'takeoffAutoFittingsQuantity',
      },
    },
  ];
  cases.forEach((testData) => {
    it(`should provide the ${testData.propertyName} column`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(TakeoffAutoFittingsGridColumnDefinition);

      Object.keys(testData.expected).forEach((key) => {
        expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
      });
    });
  });
});
