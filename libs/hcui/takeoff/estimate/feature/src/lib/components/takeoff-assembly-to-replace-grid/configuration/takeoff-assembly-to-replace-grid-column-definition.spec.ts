import { TestBed } from '@angular/core/testing';
import { TakeoffAssemblyToReplaceGridColumnDefinition } from './takeoff-assembly-to-replace-grid-column-definition';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('TakeoffAssemblyToReplaceGridColumnDefinition', () => {
  let service: TakeoffAssemblyToReplaceGridColumnDefinition;

  beforeEach(() => {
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
      providers: [TakeoffAssemblyToReplaceGridColumnDefinition],
    });
    service = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('configure Takeoff Assembly To Replace columns', () => {
    const cases = [
      {
        propertyName: 'assemblyDescription',
        expected: {
          dataField: 'itemDescription',
          width: '50%',
        },
      },
      {
        propertyName: 'takeoffType',
        expected: {
          dataField: 'assemblyType',
          width: '25%',
        },
      },
      {
        propertyName: 'totalPrice',
        expected: {
          alignment: 'right',
          dataField: 'priceTotal',
          width: '12.5%',
          headerCellTemplate: 'currencyHeaderCell',
          cellTemplate: 'precisionTwoCell',
        },
      },
      {
        propertyName: 'totalLabor',
        expected: {
          alignment: 'right',
          dataField: 'laborTotal',
          width: '12.5%',
          cellTemplate: 'precisionThreeCell',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    describe('takeoffType customizeText function', () => {
      it('should return "Count" for "C" assembly type', () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
        const customizeText = definitions.takeoffType.customizeText;
        
        const result = customizeText.call({} as any, { value: AssemblyType.Count });
        expect(result).toBe('estimateTakeoffFeature.replaceAssembly.grid.count');
      });

      it('should return "Length" for "L" assembly type', () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
        const customizeText = definitions.takeoffType.customizeText;
        
        const result = customizeText.call({} as any, { value: AssemblyType.Length });
        expect(result).toBe('estimateTakeoffFeature.replaceAssembly.grid.length');
      });

      it('should return "Length & Count" for "LnC" assembly type', () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
        const customizeText = definitions.takeoffType.customizeText;
        
        const result = customizeText.call({} as any, { value: AssemblyType.LengthAndCount });
        expect(result).toBe('estimateTakeoffFeature.replaceAssembly.grid.lengthAndCount');
      });

      it('should return the original value for unknown assembly type', () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
        const customizeText = definitions.takeoffType.customizeText;
        
        const result = customizeText.call({} as any, { value: 'UNKNOWN' });
        expect(result).toBe('UNKNOWN');
      });

      it('should return empty string for null or undefined value', () => {
        const definitions = TestBed.inject(TakeoffAssemblyToReplaceGridColumnDefinition);
        const customizeText = definitions.takeoffType.customizeText;
        
        expect(customizeText.call({} as any, { value: null })).toBe('');
        expect(customizeText.call({} as any, { value: undefined })).toBe('');
      });
    });
  });
});