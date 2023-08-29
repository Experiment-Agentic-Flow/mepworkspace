import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PricingResultsGridColumnDefinition } from './pricing-results-grid-column-definition';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

const stateServiceStub = MockService(StateService, {
  isCurrencySymbolVisible$: EMPTY,
});

describe('PricingResultsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        PricingResultsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });
  describe('configure pricing results grid columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'uom',
          alignment: 'right',
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
        },
      },
      {
        propertyName: 'acceptedPrice',
        expected: {
          dataField: 'acceptedPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          dataType: 'number',
        },
      },
      {
        propertyName: 'budget',
        expected: {
          dataField: 'budget',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(PricingResultsGridColumnDefinition);
        const stateService = TestBed.inject(StateService);
        stateService.isCurrencySymbolVisible$ = of(false);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
      it(`should provide the ${testData.propertyName} column with currency`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(PricingResultsGridColumnDefinition);
        const stateService = TestBed.inject(StateService);
        stateService.isCurrencySymbolVisible$ = of(true);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
