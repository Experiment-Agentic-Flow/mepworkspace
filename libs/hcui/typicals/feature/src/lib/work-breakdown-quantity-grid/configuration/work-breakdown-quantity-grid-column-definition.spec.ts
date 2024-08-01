import { TestBed } from '@angular/core/testing';
import { WorkBreakdownQuantityGridColumnDefinition } from './work-breakdown-quantity-grid-column-definition';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY } from 'rxjs';

describe('WorkBreakdownQuantityGridColumnDefinition', () => {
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
          },
        }),
      ],
      providers: [
        WorkBreakdownQuantityGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  describe('configure Work Breakdown Quantity grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          allowSorting: false,
          alignment: 'left',
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          width: 95,
          allowSorting: false,
          allowEditing: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  it('ngOnDestroy set isAlive false', () => {
    const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);
    expect(definitions.isAlive).toBeTruthy();
    definitions.ngOnDestroy();

    expect(definitions.isAlive).toBeFalsy();
  });

  describe('quantity', () => {
    it('should show the quantity columns ', () => {
      const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

      expect(definitions.quantity.visible).toBeTruthy();
    });
  });

  describe('validateQuantityTagsNumber', () => {
    it('should return true when the tag quantity is 0 ', () => {
      const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

      const result = definitions.validateTagsQuantity({ value: 1 });

      expect(result).toBe(true);
    });

    it('should return true when the tag quantity is a greater number than 0 ', () => {
      const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

      const result = definitions.validateTagsQuantity({ value: 1 });

      expect(result).toBe(true);
    });

    it('should return false when the tag quantity is a negative number  ', () => {
      const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

      const result = definitions.validateTagsQuantity({ value: -1 });

      expect(result).toBe(false);
    });
  });
});
