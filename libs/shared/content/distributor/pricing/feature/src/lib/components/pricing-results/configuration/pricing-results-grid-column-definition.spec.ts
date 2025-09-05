import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule} from '@jsverse/transloco';
import { PricingResultsGridColumnDefinition } from './pricing-results-grid-column-definition';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AlternatesGroupingTemplateComponent } from '../templates/alternates-grouping-template.component';
import { ItemDescriptionCellTemplateComponent } from '../../../templates/item-description-cell-template.component';

const stateServiceStub = MockService(StateService, {
  isCurrencySymbolVisible$: EMPTY,
});

describe('PricingResultsGridColumnDefinition', () => {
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
        PricingResultsGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });
  describe('configure pricing results grid columns', () => {
    const cases = [
      {
        propertyName: 'groupAlternate',
        expected: {
          dataField: 'groupAlternate',
          sortOrder: 'desc',
          groupIndex: 99,
          allowGrouping: true,
          customGroupCellTemplate: {
            templateName: 'alternatesGroupTemplate',
            component: AlternatesGroupingTemplateComponent,
          }
        }
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          width: 400,
          customCellTemplate: {
            templateName: 'itemDescriptionTemplate',
            component: ItemDescriptionCellTemplateComponent,
          }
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
