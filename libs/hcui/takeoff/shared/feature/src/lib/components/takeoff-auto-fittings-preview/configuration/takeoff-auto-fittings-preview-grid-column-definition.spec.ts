import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffAutoFittingsGridColumnDefinition } from './takeoff-auto-fittings-preview-grid-column-definition';

describe('TakeoffAutoFittingsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffAutoFittingsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
        alignment: 'right',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        dataField: 'description',
        minWidth: 178,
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
        dataField: 'size',
        width: '80px',
        id: 'takeoffAutoFittingsSize',
      },
    },
    {
      propertyName: 'quantity',
      expected: {
        alignment: 'right',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        dataField: 'quantity',
        width: '65px',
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
