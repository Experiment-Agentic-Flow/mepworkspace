import { TestBed } from '@angular/core/testing';
import { TranslocoService} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';
import { MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('AssemblyDetailsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyDetailsGridColumnDefinition,
        { provide: TranslocoService, useValue: { translate: () => { return '' } } },
      ],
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

      expect(result).toBe(true);
    });

    [0, -2].forEach((quantity) => {
      it(`should return false for quantity < 0`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        const result = columnDefinitions.validateQuantity({ value: quantity });

        expect(result).toBe(false);
      });
    });

    [
      {expected: false, value: 10.23, measureType: MeasureType.Count},
      {expected: true, value: 10, measureType: MeasureType.Count},
      {expected: true, value: 10.23, measureType: MeasureType.Length},
    ].forEach((testCase) =>
      it("should validate quantity for count items", () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const eventArg= {
          value: testCase.value,
          data: {
            measureType: testCase.measureType,
            quantity: { oldValue: 1, value: 1 },
          }
        }

        const definitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);
        const result = definitions.validateQuantityForCountItems(eventArg);
        expect(result).toEqual(testCase.expected);
      })
    );
  });
});
