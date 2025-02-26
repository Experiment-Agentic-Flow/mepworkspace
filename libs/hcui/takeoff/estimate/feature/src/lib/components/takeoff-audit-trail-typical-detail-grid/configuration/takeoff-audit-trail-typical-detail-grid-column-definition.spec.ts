import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './takeoff-audit-trail-typical-detail-grid-column-definition';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('TakeoffAuditTrailTypicalDetailGridColumnDefinition', () => {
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
          }
        }),
      ],
      providers: [
        TakeoffAuditTrailTypicalDetailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  describe('configure Takeoff Audit Trail columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: false,
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 135,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'componentProperties.installationType',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 125,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'componentProperties.material',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 150,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'componentProperties.color',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 125,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'componentProperties.finish',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
          allowSorting: false,
          allowFiltering: false,
          width: 125,
        },
      },
      {
        propertyName: 'count',
        expected: {
          dataField: 'count',
          alignment: 'right',
          width: 95,
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,      
        },
      },
      {
        propertyName: 'length',
        expected: {
          dataField: 'length',
          alignment: 'right',
          width: 95,
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition  );

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('countCalculateDisplayValue', () => {
    it('should return the assembly count if the assembly type is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: 'Length', 
          assemblyCount: 10, 
          assemblyType: AssemblyType.Count,
          quantity: 5 
        });
      
      expect(result).toEqual(10);
    });

    it('should return the assembly count if the assembly type is lengthandcount', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: 'Length', 
          assemblyCount: 10, 
          assemblyType: AssemblyType.LengthAndCount,
          quantity: 5 
        });
      
      expect(result).toEqual(10);
    });

    it('should return the quantity if the measureType is count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: ItemMeasureType.Count,
          assemblyCount: 5, 
          quantity: 10 
        });
      
      expect(result).toEqual(10);
    });

    it('should return null if the measuretype and assemblyType are not count or length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.countCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Length}, 
          measureType: 'length', 
          assemblyCount: 5, 
          quantity: 10,

        });
      
      expect(result).toBeNull();
    });  
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return the assembly length if the assembly type is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: 'count', 
          assemblyLength: 10, 
          assemblyType: AssemblyType.Length,
          quantity: 5 
        });
      
      expect(result).toEqual(10);
    });

    it('should return the assembly length if the assembly type is length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: 'count', 
          assemblyLength: 10, 
          assemblyType: AssemblyType.LengthAndCount,
          quantity: 5 
        });
      
      expect(result).toEqual(10);
    });

    it('should return the quantity if the measureType is length', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Count}, 
          measureType: ItemMeasureType.Length,
          assemblyCount: 5, 
          quantity: 10 
        });
      
      expect(result).toEqual(10);
    });

    it('should return null if the measuretype and assemblyType are not length or length and count', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailTypicalDetailGridColumnDefinition);
     
      const result = definitions.lengthCalculateDisplayValue(
        { 
          assemblyProperties: {calculationBase: CalculationBaseType.Length}, 
          measureType: ItemMeasureType.Count,
          assemblyCount: 5, 
          quantity: 10,

        });
      
      expect(result).toBeNull();
    });  
  });


});
