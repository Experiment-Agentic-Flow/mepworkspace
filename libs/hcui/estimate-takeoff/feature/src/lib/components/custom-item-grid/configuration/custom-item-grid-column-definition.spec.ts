import { TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  PriceLaborUnitCellTemplateComponent,
  SizeCellTemplateComponent,
  SizeEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  const estimateItemServiceStub = MockService(EstimateLineItemService);

  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      splitPriceAndLaborUnitEnabled$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CustomItemGridColumnDefinition,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogNumber', alignment: 'left' },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          validationRules: [{ type: 'required', message: 'caption' }],
          asyncValidationFunctions: ['customItemExists'],
          asyncValidationRuleData: [
            {
              data: { itemId: 'item-id', estimateId: 'estimate-id', itemDescription: 'new-value', sizeString: '14' },
              value: 'new-value',
            },
          ],
          asyncValidationRuleParams: [['item-id', 'estimate-id', 'new-value', '14']],
        },
      },
      { propertyName: 'material', expected: { dataField: 'material', alignment: 'left' } },
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left' } },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizes',
          alignment: 'left',
          minWidth: 170,
          customCellTemplate: {
            templateName: 'sizeCellTemplate',
            component: SizeCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'sizeEditCellTemplate',
            component: SizeEditCellTemplateComponent,
          },
          asyncValidationFunctions: ['customItemExists'],
          asyncValidationRuleData: [
            {
              data: { itemId: 'item-id', estimateId: 'estimate-id', itemDescription: 'description', sizeString: '6x1' },
              value: '6x1',
            },
          ],
          asyncValidationRuleParams: [['item-id', 'estimate-id', 'description', '6x1']],
        },
      },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left' } },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          headerCellTemplate: 'currencyHeaderCell',
          cellTemplate: 'precisionTwoCell',
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 99999.0,
              message: 'caption',
            },
          ],
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
        },
      },
      {
        propertyName: 'priceLaborUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          validationRules: [
            {
              type: 'range',
              min: 1,
              message: 'caption',
            },
          ],
        },
      },

      { propertyName: 'priceUnit', expected: { dataField: 'priceQuantity', alignment: 'right' } },
      { propertyName: 'laborUnit', expected: { dataField: 'laborQuantity', alignment: 'right' } },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(CustomItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          switch (key) {
            case 'validationRules':
              const rules = definitions[testData.propertyName].validationRules.filter((rule) => rule.type !== 'async');

              expect(rules).toEqual(testData.expected.validationRules);
              break;

            case 'asyncValidationFunctions':
              const estimateLineItemService = TestBed.inject(EstimateLineItemService);
              const asyncRules = definitions[testData.propertyName].validationRules.filter(
                (rule) => rule.type === 'async'
              );
              let asyncRuleCount = 0;
              asyncRules.forEach((asyncRule) => {
                const functionName = testData.expected.asyncValidationFunctions[asyncRuleCount];
                const functionSpy = jasmine.createSpy(functionName).and.returnValue(of());
                estimateLineItemService[functionName] = functionSpy;

                const ruleData = testData.expected.asyncValidationRuleData[asyncRuleCount];
                const ruleParams = testData.expected.asyncValidationRuleParams[asyncRuleCount++];

                asyncRule.validationCallback(ruleData);

                expect(functionSpy).toHaveBeenCalledWith(...ruleParams);
              });
              break;

            case 'asyncValidationRuleData':
            case 'asyncValidationRuleParams':
              break;

            default:
              expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });

  describe('Price and labor feature flag is enabled', () => {
    let columnDefinition: CustomItemGridColumnDefinition;

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(true);
      columnDefinition = TestBed.inject(CustomItemGridColumnDefinition);
    });

    it('should display the price unit column', () => {
      expect(columnDefinition.priceUnit.visible).toBeTruthy();
    });

    it('should display the labor unit column', () => {
      expect(columnDefinition.laborUnit.visible).toBeTruthy();
    });

    it('should not display the priceLaborUnit column', () => {
      expect(columnDefinition.priceLaborUnit.visible).toBeFalsy();
    });

    it('should disable priceLaborUnit column validation', () => {
      expect(columnDefinition.priceLaborUnit.validationRules).toEqual([]);
    });
  });

  describe('Price and labor unit feature flag is disabled', () => {
    let columnDefinition: CustomItemGridColumnDefinition;

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(false);
      columnDefinition = TestBed.inject(CustomItemGridColumnDefinition);
    });

    it('should not display the price unit column', () => {
      expect(columnDefinition.priceUnit.visible).toBeFalsy();
    });

    it('should not display the labor unit column', () => {
      expect(columnDefinition.laborUnit.visible).toBeFalsy();
    });

    it('should display the priceLaborUnit column', () => {
      expect(columnDefinition.priceLaborUnit.visible).toBeTruthy();
    });
  });
});
