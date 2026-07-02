import { TestBed } from '@angular/core/testing';
import { DiscountMultiplierCellTemplateComponent, NetPriceCellTemplateComponent } from '@hcworkspace/takeoff/shared/ui';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { TranslocoLocaleModule, TranslocoLocaleService, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { SummaryNotficationCellTemplateComponent } from '../templates/summary-notification-cell-template.component';
import { EMPTY, filter, of } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryDrawingGroupingTemplateComponent } from '../templates/summary-drawing-grouping-template.component';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SummarySupplierGroupingTemplateComponent } from '../templates/summary-supplier-grouping-template.component';
import { SummaryDescriptionCellTemplateComponent } from '../templates/summary-description-template/summary-description-template.component';
import { SummaryItemTypeGroupingTemplateComponent } from '../templates/summary-item-type-grouping-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { BehaviorSubject } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../../summary-flags';
import { signal } from '@angular/core';
import {
  LaborHoursCellTemplateComponent,
  TotalLaborHoursCellTemplateComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';

describe('SummaryGridColumnDefinition', () => {
  let contentViewTypeSubject: BehaviorSubject<ContentViewType>;

  beforeEach(() => {
    jest.resetAllMocks();
    contentViewTypeSubject = new BehaviorSubject(ContentViewType.UK);
    const stateServiceStub = {
      currencySymbol$: EMPTY,
      estimateWbsTrees$: of(),
      contentViewType$: contentViewTypeSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        SummaryGridColumnDefinition,
        {
          provide: FeatureFlagsApi,
          useValue: {
            getFlagStatus: jest.fn().mockReturnValue(() => false),
          },
        },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideTranslocoLocale(),
      ],
    });
  });

  describe('configure summary columns', () => {
    const cases = [
      {
        propertyName: 'isDesignation',
        expected: {
          dataField: 'isDesignation',
          allowSorting: false,
          sortIndex: 0,
          sortOrder: 'desc',
          visible: false,
        },
      },
      {
        propertyName: 'itemId',
        expected: {
          dataField: 'itemId',
          allowSorting: false,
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
          sortIndex: 1,
          sortOrder: 'asc',
          allowFiltering: true,
          allowGrouping: true,
          customGroupCellTemplate: {
            templateName: 'summaryItemTypeGroupingTemplate',
            component: SummaryItemTypeGroupingTemplateComponent,
          },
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
          sortIndex: 2,
          sortOrder: 'asc',
          allowFiltering: true,
          customCellTemplate: {
            templateName: 'summaryDescriptionTemplate',
            component: SummaryDescriptionCellTemplateComponent,
          },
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
          allowGrouping: true,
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
          allowGrouping: true,
          customGroupCellTemplate: {
            templateName: 'customSupplierGroupCellTemplate',
            component: SummarySupplierGroupingTemplateComponent,
          },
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
          allowSorting: false,
          allowFiltering: true,
          filterOperations: ['=', '!=', 'contains', 'notcontains'],
        },
      },
      {
        propertyName: 'priceCode',
        expected: {
          dataField: 'componentProperties.tsi',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          allowGrouping: false,
          allowEditing: false,
        },
      },
      {
        propertyName: 'quantityCountLength',
        expected: {
          dataField: undefined,
          alignment: 'center',
          isBand: true,
        },
      },
      {
        propertyName: 'quantityCount',
        expected: {
          dataField: 'quantityCount',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'quantityLength',
        expected: {
          dataField: 'quantityLength',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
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
            templateName: 'discountMultiplierTemplate',
            component: DiscountMultiplierCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 10.0,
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
            templateName: 'netPriceCellTemplate',
            component: NetPriceCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
            {
              type: 'custom',
              reevaluate: true,
              validationCallback: expect.any(Function),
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
            templateName: 'mepLaborHoursCell',
            component: LaborHoursCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowEditing: true,
          editorOptions: { format: '#0.000', step: 0 },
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
        propertyName: 'priceUnit',
        expected: {
          dataField: 'priceQuantity',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryPricePerUnitTemplate',
            component: SummaryPricePerUnitCellTemplateComponent,
          },
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'laborUnit',
        expected: {
          dataField: 'laborQuantity',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'summaryPricePerUnitTemplate',
            component: SummaryPricePerUnitCellTemplateComponent,
          },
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
          customCellTemplate: {
            templateName: 'mepTotalLaborHoursCell',
            component: TotalLaborHoursCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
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
      {
        propertyName: 'material',
        expected: {
          dataField: 'componentProperties.material',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          allowGrouping: true,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'componentProperties.color',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          allowGrouping: true,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'componentProperties.finish',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          allowGrouping: true,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'componentProperties.installationType',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: true,
          allowFiltering: true,
          allowGrouping: true,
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

  describe('net price Range validation', () => {
    it('should reject net price values above the derived discount multiplier cap', () => {
      // Arrange
      const translocoService = TestBed.inject(TranslocoService);
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);

      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue('40.00' as any);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key, params) => {
        if (key === 'summary.netPriceDiscountMultiplierRange') {
          return `max=${(params as any)?.maxNetPrice}`;
        }
        return key as string;
      });

      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const validationRule = summaryGridColumnDefinition.netPrice.validationRules[1];
      const rule = { message: 'caption' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { unitPrice: 4 },
        rule,
      });

      expect(isValid).toBe(false);
      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(40, 'decimal', undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      expect(translateSpy).toHaveBeenCalledWith('summary.netPriceDiscountMultiplierRange', {
        maxNetPrice: '40.00',
      });
      expect(rule.message).toBe('max=40.00');
    });

    it('should skip the discount multiplier range validation when unit price is zero', () => {
      // Arrange
      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const validationRule = summaryGridColumnDefinition.netPrice.validationRules[1];
      const rule = { message: 'caption' };

      // Act
      const isValid = validationRule.validationCallback({
        value: 41,
        data: { unitPrice: 0 },
        rule,
      });

      // Assert
      expect(isValid).toBe(true);
      expect(rule.message).toBe('caption');
    });

    it('should skip the discount multiplier range validation when row is a non-editable designation', () => {
      // Arrange
      const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);
      const validationRule = summaryGridColumnDefinition.netPrice.validationRules[1];
      const rule = { message: 'caption' };

      // Act
      const isValid = validationRule.validationCallback({
        value: 100,
        data: { unitPrice: 4, isDesignation: true, assemblyType: AssemblyType.Length },
        rule,
      });

      // Assert
      expect(isValid).toBe(true);
      expect(rule.message).toBe('caption');
    });
  });

  describe(`Add the currency on column's caption for Summary BOM`, () => {
    ['unitPrice', 'netPrice', 'priceTotal'].forEach((propertyName) => {
      it(`should show currency symbol on ${propertyName} column caption`, () => {
        const currencySymbol = '$';
        const stateService = TestBed.inject(StateService);
        stateService.currencySymbol$ = of(currencySymbol);
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue(propertyName);

        const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

        expect(summaryGridColumnDefinition[propertyName].caption).toEqual(`${propertyName} (${currencySymbol})`);
      });
    });
  });

  describe('workBreakdown columns', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTrees$', () => {
      const stateService = TestBed.inject(StateService);
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: 'treeId 2',
          name: 'WorkBreakdown2',
        },
        <WorkBreakdownTree>{
          id: 'treeId 3',
          name: 'WorkBreakdown3',
        },
        <WorkBreakdownTree>{
          id: 'treeId 4',
          name: 'WorkBreakdown4',
        },
      ];
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'workBreakdownStructure.treeNames.WorkBreakdown2':
            return 'System';
          case 'workBreakdownStructure.treeNames.WorkBreakdown3':
            return 'Phase';
          case 'workBreakdownStructure.treeNames.WorkBreakdown4':
            return 'Area';
          default:
            return key;
        }
      });

      stateService.estimateWbsTrees$ = of(wbsTreeList);

      const definitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(wbsTreeList.length);
      expect(definitions.workBreakdownExtendedColumns[0].dataField).toEqual('workBreakdown2');
      expect(definitions.workBreakdownExtendedColumns[0].caption).toEqual('System');
      expect(definitions.workBreakdownExtendedColumns[1].dataField).toEqual('workBreakdown3');
      expect(definitions.workBreakdownExtendedColumns[1].caption).toEqual('Phase');
      expect(definitions.workBreakdownExtendedColumns[2].dataField).toEqual('workBreakdown4');
      expect(definitions.workBreakdownExtendedColumns[2].caption).toEqual('Area');
    });

    it('workBreakdownExtendedColumns should be empty when estimateWbsTrees$ is empty', () => {
      const stateService = TestBed.inject(StateService);
      stateService.estimateWbsTrees$ = of([]);

      const definitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(0);
    });

    it('should show priceUnit and laborUnit', () => {
      const stateService = TestBed.inject(StateService);

      const definitions = TestBed.inject(SummaryGridColumnDefinition);

      expect(definitions.priceUnit.visible).toBeTruthy();
      expect(definitions.laborUnit.visible).toBeTruthy();
    });
  });

  describe('Calculate cell value', () => {
    describe('unitPrice column', () => {
      it('should return null when isDesignation is true', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { unitPrice: 10.99, isDesignation: true };

        const result = definitions.unitPrice.calculateCellValue(data);

        expect(result).toBeNull();
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { unitPrice: 10.99, isDesignation: false };

        const result = definitions.unitPrice.calculateCellValue(data);

        expect(result).toEqual(10.99);
      });
    });

    describe('discountMultiplier column', () => {
      it('should return 1 when isDesignation is true', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { discountMultiplier: 0.85, isDesignation: true };

        const result = definitions.discountMultiplier.calculateCellValue(data);

        expect(result).toBe(1);
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { discountMultiplier: 0.85, isDesignation: false };

        const result = definitions.discountMultiplier.calculateCellValue(data);

        expect(result).toEqual(0.85);
      });
    });

    describe('netPrice column', () => {
      it('should return null when isDesignation is true and designation is not editable(AssemblyType is not Count)', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { netPrice: 25.75, isDesignation: true, assemblyType: AssemblyType.Length };

        const result = definitions.netPrice.calculateCellValue(data);

        expect(result).toBeNull();
      });

      it('should return null when isDesignation is true and designation is editable(AssemblyType is Count) but TruEst_Designations_EditPriceLabor FF is disabled', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { netPrice: 25.75, isDesignation: true, assemblyType: AssemblyType.Count };

        const result = definitions.netPrice.calculateCellValue(data);

        expect(result).toBeNull();
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { netPrice: 25.75, isDesignation: false };

        const result = definitions.netPrice.calculateCellValue(data);

        expect(result).toEqual(25.75);
      });

      it('should return the value when isDesignation is true and designation is editable(AssemblyType is Count)', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          return flag === FeatureFlags.TruEst_Designations_EditPriceLabor ? signal(true) : signal(false);
        });
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { netPrice: 25.75, isDesignation: true, assemblyType: AssemblyType.Count };

        const result = definitions.netPrice.calculateCellValue(data);

        expect(result).toEqual(25.75);
      });
    });

    describe('priceUnit column', () => {
      it('should return 1 when isDesignation is true', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceQuantity: 200, isDesignation: true };

        const result = definitions.priceUnit.calculateCellValue(data);

        expect(result).toBe(1);
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceQuantity: 200, isDesignation: false };

        const result = definitions.priceUnit.calculateCellValue(data);

        expect(result).toEqual(200);
      });
    });

    describe('priceTotal column', () => {
      it('should return null when isDesignation is true and assemblyType other than Count)', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceTotal: 150.5, isDesignation: true };

        const result = definitions.priceTotal.calculateCellValue(data);

        expect(result).toBeNull();
      });

      it('should return null when isDesignation is true and assemblyType Count, but TruEst_Designations_EditPriceLabor FF disabled)', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceTotal: 150.5, isDesignation: true, assemblyType: AssemblyType.Count };

        const result = definitions.priceTotal.calculateCellValue(data);

        expect(result).toBeNull();
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceTotal: 150.5, isDesignation: false };

        const result = definitions.priceTotal.calculateCellValue(data);

        expect(result).toEqual(150.5);
      });

      it('should return the value when isDesignation is true and assemblyType Count', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
          return flag === FeatureFlags.TruEst_Designations_EditPriceLabor ? signal(true) : signal(false);
        });

        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { priceTotal: 150.5, isDesignation: true, assemblyType: AssemblyType.Count };

        const result = definitions.priceTotal.calculateCellValue(data);

        expect(result).toEqual(150.5);
      });
    });

    describe('laborQuantity column', () => {
      it('should return 1 when isDesignation is true', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { laborQuantity: 200, isDesignation: true };

        const result = definitions.laborUnit.calculateCellValue(data);

        expect(result).toBe(1);
      });

      it('should return the value when isDesignation is false', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { laborQuantity: 200, isDesignation: false };

        const result = definitions.laborUnit.calculateCellValue(data);

        expect(result).toEqual(200);
      });
    });

    describe('itemType column', () => {
      it('should return designation translation when itemType is designation', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
          if (key === `${featureScopeName}.grid.designation`) {
            return 'designation';
          }
          return key;
        });
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { itemType: 'designation', isDesignation: true };

        const result = definitions.itemType.calculateCellValue(data);

        expect(result).toBe('designation');
      });

      it('should return the value when itemType is not designation', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { itemType: 'someItemType', isDesignation: false };

        const result = definitions.itemType.calculateCellValue(data);

        expect(result).toBe('someItemType');
      });
    });

    describe('quantityCount column', () => {
      it('should return the value when greater than 0', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { quantityCount: 100 };

        const result = definitions.quantityCount.calculateCellValue(data);

        expect(result).toBe(100);
      });

      it('should return null when equal to 0', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { quantityCount: 0 };

        const result = definitions.quantityCount.calculateCellValue(data);

        expect(result).toBeNull();
      });
    });

    describe('quantityLength column', () => {
      it('should return the value when greater than 0', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { quantityLength: 200 };

        const result = definitions.quantityLength.calculateCellValue(data);

        expect(result).toBe(200);
      });

      it('should return null when equal to 0', () => {
        const definitions = TestBed.inject(SummaryGridColumnDefinition);
        const data = { quantityLength: 0 };

        const result = definitions.quantityLength.calculateCellValue(data);

        expect(result).toBeNull();
      });
    });
  });

  it('ngOnDestroy set isAlive false', () => {
    const definitions = TestBed.inject(SummaryGridColumnDefinition);
    expect(definitions.isAlive).toBeTruthy();
    definitions.ngOnDestroy();

    expect(definitions.isAlive).toBeFalsy();
  });

  describe('priceCode column behavior', () => {
    it('should return TSI code in UK region', () => {
      contentViewTypeSubject.next(ContentViewType.UK);
      const service = TestBed.inject(SummaryGridColumnDefinition);

      const value = service.priceCode.calculateCellValue({
        componentProperties: { tsi: 'TSI123', upc: null },
      });

      expect(value).toBe('TSI123');
    });

    it('should return UPC code in NA region', () => {
      contentViewTypeSubject.next(ContentViewType.NAElectrical);
      const service = TestBed.inject(SummaryGridColumnDefinition);

      const value = service.priceCode.calculateCellValue({
        componentProperties: { tsi: null, upc: 'UPC123' },
      });

      expect(value).toBe('UPC123');
    });

    it('should return null when no codes are present', () => {
      contentViewTypeSubject.next(ContentViewType.NAMechanical);
      const service = TestBed.inject(SummaryGridColumnDefinition);

      const value = service.priceCode.calculateCellValue({
        componentProperties: {},
      } as any);

      expect(value).toBeNull();
    });
  });
});
