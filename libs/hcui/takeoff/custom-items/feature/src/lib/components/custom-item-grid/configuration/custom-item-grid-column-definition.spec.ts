import { TestBed } from '@angular/core/testing';
import { CustomItemValidationService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SizeCellTemplateComponent, SizeEditCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { PreloadAllModules } from '@angular/router';

describe('CustomItemGridColumnDefinition', () => {
  const customItemValidationService = MockService(CustomItemValidationService);

  beforeEach(() => {
    jest.clearAllMocks();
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
        CustomItemGridColumnDefinition,
        { provide: CustomItemValidationService, useFactory: () => customItemValidationService },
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

            default:
              expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });

  describe('configure custom item for testing size custom rules ', () => {
    const cases = [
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
          customValidationRuleData: [
            {
              data: { estimateId: 'estimate-id', itemDescription: 'description', sizeString: '1x1' },
              value: ['','1','1']
            },
            {
              data: { estimateId: 'estimate-id', itemDescription: 'description', sizeString: '1x1' },
              value: ['1','','1']
            },
            {
              data: { estimateId: 'estimate-id', itemDescription: 'description', sizeString: '1x1' },
              value: ['1','1','']
            }],

        }
      },
    ];

    cases.forEach((testData) => {
    it('should return false if sizeOne is only empty value', () => {

      const definitions = TestBed.inject(CustomItemGridColumnDefinition);
      const customRules = definitions[testData.propertyName].validationRules.filter(
      (rule) => rule.type === 'custom'
      );

      customRules.forEach((customRule) => {
      const ruleData = testData.expected.customValidationRuleData[0];
      const result=customRule.validationCallback(ruleData);

      expect(result).toBeFalsy();
    });
  });

  it('should return false if sizeTwo is only empty value', () => {
    const definitions = TestBed.inject(CustomItemGridColumnDefinition);
    const customRules = definitions[testData.propertyName].validationRules.filter(
      (rule) => rule.type === 'custom'
    );

    customRules.forEach((customRule) => {
      const ruleData = testData.expected.customValidationRuleData[1];
      const result=customRule.validationCallback(ruleData);

      expect(result).toBeFalsy();
    });
  });

  it('should return true if sizeThree is only empty value', () => {
    const definitions = TestBed.inject(CustomItemGridColumnDefinition);
    const customRules = definitions[testData.propertyName].validationRules.filter(
      (rule) => rule.type === 'custom'
    );

    customRules.forEach((customRule) => {
      const ruleData = testData.expected.customValidationRuleData[2];
      const result=customRule.validationCallback(ruleData);

      expect(result).toBeTruthy();

  });
});

 });
});

  describe('columns', () => {
    let columnDefinition: CustomItemGridColumnDefinition;

    beforeEach(() => {
      columnDefinition = TestBed.inject(CustomItemGridColumnDefinition);
    });

    it('should display the price unit column', () => {
      expect(columnDefinition.priceUnit.visible).toBeTruthy();
    });

    it('should display the labor unit column', () => {
      expect(columnDefinition.laborUnit.visible).toBeTruthy();
    });
  });

  describe('validateItemUnique', () => {
    let definitions: CustomItemGridColumnDefinition;
    let validationService: CustomItemValidationService;
    let asyncRule;

    beforeEach(() => {
      definitions = TestBed.inject(CustomItemGridColumnDefinition);
      validationService = TestBed.inject(CustomItemValidationService);
      const asyncRules = definitions['itemDescription'].validationRules.filter((rule) => rule.type === 'async');
      asyncRule = asyncRules[0];
    });

    it('should NOT call API and pass validation when itemDescription is empty', async () => {
      validationService.customItemExists = jest.fn().mockReturnValue(of(false));

      const result = await asyncRule.validationCallback({
        column: { dataField: 'itemDescription' },
        data: { estimateId: 'est-1', itemDescription: '', sizeString: '14' },
      });

      expect(result).toBe(true);
      expect(validationService.customItemExists).not.toHaveBeenCalled();
    });

    it('should NOT call API and pass validation when description has not changed from original (un-edited) value', async () => {
      validationService.customItemExists = jest.fn().mockReturnValue(of(false));

      const result = await asyncRule.validationCallback({
        column: { dataField: 'itemDescription' },
        data: {
          estimateId: 'est-1',
          itemDescription: 'Same Description',
          itemDescriptionOriginal: 'Same Description',
          sizeString: '14',
        }
      });

      expect(result).toBe(true);
      expect(validationService.customItemExists).not.toHaveBeenCalled();
    });

    it('should call API when description has changed and pass validation when item does not exist', async () => {
      validationService.customItemExists = jest.fn().mockReturnValue(of(false));

      const eventData = {
        estimateId: 'est-1',
        itemDescription: 'New Description',
        itemDescriptionOriginal: 'Old Description',
        sizeString: '14',
      };
      const result = await asyncRule.validationCallback({
        column: { dataField: 'itemDescription' },
        data: eventData
      });

      expect(result).toBe(true);
      expect(validationService.customItemExists).toHaveBeenCalledWith('est-1', 'New Description', '14');
    });

    it('should call API when description has changed and fail validation when item already exists', async () => {
      validationService.customItemExists = jest.fn().mockReturnValue(of(true));

      const eventData = {
        estimateId: 'est-1',
        itemDescription: 'Duplicate Description',
        itemDescriptionOriginal: 'Old Description',
        sizeString: '14',
      };
      const result = await asyncRule.validationCallback({
        column: { dataField: 'itemDescription' },
        data: eventData
      });

      expect(result).toBe(false);
      expect(validationService.customItemExists).toHaveBeenCalledWith('est-1', 'Duplicate Description', '14');
    });

    it('should NOT call API and pass validation when sizes has not changed from original (un-edited) value', async () => {
      const result = await asyncRule.validationCallback({
        column: { dataField: 'sizes' },
        data: { estimateId: 'est-1', itemDescription: '', sizes: ['1', '2', '3'], sizesOriginal: ['1', '2', '3'] },
      });

      expect(result).toBe(true);
      expect(validationService.customItemExists).not.toHaveBeenCalled();
    });

    it('should call API when size has changed and fail validation when item exists', async () => {
      validationService.customItemExists = jest.fn().mockReturnValue(of(true));

      const result = await asyncRule.validationCallback({
        column: { dataField: 'sizes' },
        data: { estimateId: 'est-1', itemDescription: '', sizes: ['1', '2', '4'], sizesOriginal: ['1', '2', '3'] },
      });

      expect(result).toBe(false);
      expect(validationService.customItemExists).toHaveBeenCalled();
    });
  });
});
