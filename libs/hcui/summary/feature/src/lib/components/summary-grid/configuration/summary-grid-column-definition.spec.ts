import { TestBed } from '@angular/core/testing';
import { SummaryDiscountMultiplierCellTemplateComponent } from '../templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SummaryNotficationCellTemplateComponent } from '../templates/summary-notification-cell-template.component';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryDrawingGroupingTemplateComponent } from '../templates/summary-drawing-grouping-template.component';

describe('SummaryGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = {
      isFeatureWbs$: of(false),
      currencySymbol$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        SummaryGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure summary columns', () => {
    const cases = [
      {
        propertyName: 'itemId',
        expected: {
          dataField: 'itemId',
          allowSorting: true,
          sortIndex: 99,
          sortOrder: 'asc',
          visible: false,
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          sortIndex: 0,
          sortOrder: 'asc',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          sortIndex: 1,
          sortOrder: 'asc',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'sizeString',
        expected: {
          dataField: 'sizeString',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplier',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'quotes',
        expected: {
          dataField: 'quotes',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          width: 200,
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'unitPrice',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryNotificationTemplate',
            component: SummaryNotficationCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          minWidth: 80,
        },
      },
      {
        propertyName: 'discountMultiplier',
        expected: {
          dataField: 'discountMultiplier',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryDiscountMultiplierTemplate',
            component: SummaryDiscountMultiplierCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0, showClearButton: true },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
        },
      },
      {
        propertyName: 'netPrice',
        expected: {
          dataField: 'netPrice',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryNotificationTemplate',
            component: SummaryNotficationCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: true },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 99999.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
          minWidth: 80,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryNotificationTemplate',
            component: SummaryNotficationCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0, showClearButton: true },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
          allowFiltering: true,
          minWidth: 80,
        },
      },
      {
        propertyName: 'priceLaborUnit',
        expected: {
          dataField: 'priceLaborUnitDisplayValue',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryPricePerUnitTemplate',
            component: SummaryPricePerUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'priceTotal',
        expected: {
          dataField: 'priceTotal',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'laborTotal',
        expected: {
          dataField: 'laborTotal',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'workBreakdown',
        expected: {
          dataField: 'workBreakdown1',
          visible: false,
          allowFiltering: true,
          allowGrouping: false,
        },
      },
      {
        propertyName: 'drawing',
        expected: {
          dataField: 'drawingId',
          visible: false,
          allowFiltering: true,
          allowGrouping: true,
          customGroupCellTemplate: {
            templateName: 'customGroupCellTemplate',
            component: SummaryDrawingGroupingTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SummaryGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should allowGrouping for workBreakdown only when isFeatureWbs flag is true', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const stateService = TestBed.inject(StateService);
      stateService.isFeatureWbs$ = of(true);

      const definitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(definitions['workBreakdown'].allowGrouping).toBeTruthy();
    });
  });

  describe('Customize Text', () => {
    it('should have two decimal places for unit price column value', () => {
      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

      expect(summaryGridColumnDefinition.unitPrice.customizeText({ value: 1.1234 })).toEqual('1.12');
    });

    it('should have two decimal places for net price column value', () => {
      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

      expect(summaryGridColumnDefinition.netPrice.customizeText({ value: 1.1234 })).toEqual('1.12');
    });

    it('should have three decimal places for labor column value', () => {
      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

      expect(summaryGridColumnDefinition.labor.customizeText({ value: 1.1234 })).toEqual('1.123');
    });
  });

  describe(`Add the currency on column's caption for Summary BOM`, () => {
    ['unitPrice', 'netPrice', 'priceTotal'].forEach((propertyName)=>{
      it(`should show currency symbol on ${propertyName} column caption`, () =>{
        const currencySymbol = '$';
        const stateService = TestBed.inject(StateService);
        stateService.currencySymbol$ = of(currencySymbol);
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue(propertyName);

        const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

        expect(summaryGridColumnDefinition[propertyName].caption).toEqual(`${propertyName} (${currencySymbol})`)
      })
    })
  });
});
