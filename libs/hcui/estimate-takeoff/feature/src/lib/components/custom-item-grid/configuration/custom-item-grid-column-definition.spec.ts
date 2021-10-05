import { TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  PriceLaborUnitCellTemplateComponent,
  SizeCellTemplateComponent,
  SizeEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AsyncRule } from 'devextreme/ui/validation_engine';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  const estimateItemServiceStub = MockService(EstimateLineItemService);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CustomItemGridColumnDefinition,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
          asyncValidationRuleData: [{ data: { itemId: 'item-id', estimateId: 'estimate-id' }, value: 'new-value' }],
          asyncValidationRuleParams: [['item-id', 'estimate-id', 'new-value']],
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

  it('should validate that the item is unique', () => {
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    estimateLineItemService.customItemExists = jasmine.createSpy('customItemExists').and.returnValue(of());

    const customItemGridColumnDefinition = TestBed.inject(CustomItemGridColumnDefinition);
    const asyncRule = customItemGridColumnDefinition.itemDescription.validationRules.find(
      (rule) => rule.type === 'async'
    ) as AsyncRule;
    asyncRule.validationCallback({ data: { itemId: 'item-id', estimateId: 'estimate-id' }, value: 'new-value' });

    expect(estimateLineItemService.customItemExists).toHaveBeenCalledWith('item-id', 'estimate-id', 'new-value');
  });
});
