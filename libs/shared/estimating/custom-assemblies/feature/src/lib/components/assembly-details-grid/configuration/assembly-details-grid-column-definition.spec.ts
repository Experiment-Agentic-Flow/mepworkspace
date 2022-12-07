import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';

describe('AssemblyDetailsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [AssemblyDetailsGridColumnDefinition],
    });
  });

  describe('configure assemblies details grid columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          caption: 'caption',
          allowResizing: false,
          allowSorting: false,
          allowFiltering: false,
          minWidth: 130,
          width: '40%',
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowResizing: false,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'base',
        expected: {
          dataField: 'base',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowResizing: false,
          allowSearch: false,
          allowFiltering: false,
          width: 100,
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity.value',
          caption: 'caption',
          allowResizing: false,
          allowSorting: false,
          allowFiltering: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: true },
          width: 90,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('validateQuantity', () => {
    it(`should return true for quantity > 0`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };
      const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

      const result = columnDefinitions.validateQuantity({ value: 3 });

      expect(result).toBeTrue();
    });

    [0, -2].forEach((quantity) => {
      it(`should return false for quantity < 0`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        const result = columnDefinitions.validateQuantity({ value: quantity });

        expect(result).toBeFalse();
      });
    });

    it('should validate quantity when measureType is Count and hasMateria3DImage', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };
      const eventArg = {
        value: 9,
        data: {
          measureType: 'Count',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity and return false when measureType is Count  hasMateria3DImage is true and current value lower than the initial one', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };
      const eventArg = {
        value: 8,
        data: {
          measureType: 'Count',
          hasMateria3DImage: true,
          quantity: { oldValue: 10, value: 10 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeFalsy();
    });

    it('should validate quantity and return true when measureType is not Count', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };
      const eventArg = {
        value: 9,
        data: {
          measureType: 'Length',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity and return true when hasMateria3DImage is false', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };
      const eventArg = {
        value: 9,
        data: {
          measureType: 'Count',
          hasMateria3DImage: false,
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should not validate quantity for a rational number when measureType is Count and hasMateria3DImage is true', () => {
      const eventArg = {
        value: 10.23,
        data: {
          measureType: 'Count',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 10 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountMeasureWith3D(eventArg);
      expect(result).toBeFalsy();
    });

    it('should validate quantity for a rational number when measureType is Count and hasMateria3DImage is false', () => {
      const eventArg = {
        value: 10.23,
        data: {
          measureType: 'Count',
          hasMateria3DImage: false,
          quantity: { oldValue: 1, value: 10 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountMeasureWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity for whole number when measureType is Count and hasMateria3DImage is true', () => {
      const eventArg = {
        value: 10,
        data: {
          measureType: 'Count',
          hasMateria3DImage: true,
          quantity: { oldValue: 1, value: 10.23 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountMeasureWith3D(eventArg);
      expect(result).toBeTruthy();
    });

    it('should validate quantity for a rational number when measureType is not Count', () => {
      const eventArg = {
        value: 10.23,
        data: {
          measureType: 'Length',
          quantity: { oldValue: 1, value: 1 },
        },
      };

      const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = definitions.validateQuantityForCountMeasureWith3D(eventArg);
      expect(result).toBeTruthy();
    });
  });
});
