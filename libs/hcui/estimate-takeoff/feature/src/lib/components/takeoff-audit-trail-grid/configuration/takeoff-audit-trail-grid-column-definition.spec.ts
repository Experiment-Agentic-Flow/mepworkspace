import { TestBed } from '@angular/core/testing';
import { Catalog, Origin, WorkBreakdownTree, PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  QuantityCellTemplateComponent,
  SourceCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';

describe('TakeoffAuditTrailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };
    const stateServiceStub = MockService(StateService, {
      estimateWbsTrees$: of(),
      isAutomaticFittingsEnabled$: of(),
      featureLineItemAttachments$: of(),
      allDrawings$: of(),
      selectedEstimatePhysicalDrawings$: of(),
      splitPriceAndLaborUnitEnabled$: of(),
      isQuantityColumnEnabled$: of(),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffAuditTrailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure Takeoff Audit Trail columns', () => {
    const cases = [
      {
        propertyName: 'source',
        expected: {
          dataField: 'catalog',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'sourceTemplate',
            component: SourceCellTemplateComponent,
          },
          allowSorting: false,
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
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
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
          allowFiltering: true,
        },
      },
      {
        propertyName: 'count',
        expected: {
          dataField: 'count',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'countLengthTemplate',
            component: CountLengthCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
        },
      },
      {
        propertyName: 'length',
        expected: {
          dataField: 'length',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'countLengthTemplate',
            component: CountLengthCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'quantityTemplate',
            component: QuantityCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: true },
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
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
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'netPrice',
        expected: {
          dataField: 'netPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'precisionThreeCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'pricePerUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'totalPrice',
        expected: {
          dataField: 'priceTotal',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'totalLabor',
        expected: {
          dataField: 'laborTotal',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          headerCellTemplate: 'defaultHeaderCell',
          allowSorting: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'drawing',
        expected: {
          dataField: 'drawingId',
          filterOperations: ['contains'],
          allowSorting: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'origin',
        expected: {
          dataField: 'origin',
          allowSorting: true,
          allowFiltering: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('custom validation', () => {
    it('should return false when lineitem is an assembly and quantity is zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when lineitem is an assembly and quantity is non-zero', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: true },
        value: 1,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });

    it('should return true when lineitem is not an assembly', () => {
      const eventArg = <any>{
        data: <any>{ isAssembly: false },
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateAssemblyQuantity(eventArg);
      expect(result).toBeTruthy();
    });
  });

  describe('catalog filtering', () => {
    it('should apply with Catalog=Custom and IsAssembly=false on Custom Items filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.Custom);

      expect(result).toEqual([['Catalog', '=', 'Custom'], 'and', ['IsAssembly', '=', false]]);
    });

    it('should apply with Catalog=Custom and IsAssembly=false on Custom Assembly Items filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.CustomAssembly);

      expect(result).toEqual([['Catalog', '=', 'Custom'], 'and', ['IsAssembly', '=', true]]);
    });

    it('should apply catalog with same as selected value when not equal to Custom Assembly or Custom Items', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.catalogFilterExpression(Catalog.Assemblies);

      expect(result).toEqual(['Catalog', '=', 'Assemblies']);
    });
  });

  describe('workBreakdown columns', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTrees$', () => {
      const stateService = TestBed.inject(StateService);
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: '1232-1312-3123-4587',
          name: 'WorkBreakdown2',
        },
        <WorkBreakdownTree>{
          id: '4587-1312-3123-',
          name: 'WorkBreakdown3',
        },
      ];
      stateService.estimateWbsTrees$ = of(wbsTreeList);

      const expectedColumns = [
        {
          dataField: 'workBreakdown2',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsExtendedEditCellTemplate',
            component: WbsExtendedEditCellTemplateComponent,
          },
          allowEditing: true,
          minWidth: 100,
          allowFiltering: true,
        },
        {
          dataField: 'workBreakdown3',
          customCellTemplate: {
            templateName: 'wbsAuditTrailExtendedCellTemplate',
            component: WbsAuditTrailExtendedCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'wbsExtendedEditCellTemplate',
            component: WbsExtendedEditCellTemplateComponent,
          },
          allowEditing: true,
          minWidth: 100,
          allowFiltering: true,
        },
      ];

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(wbsTreeList.length);

      expectedColumns.forEach((column, index) => {
        Object.keys(column).forEach((key) => {
          expect(definitions.workBreakdownExtendedColumns[index][key]).toEqual(expectedColumns[index][key]);
        });
      });
    });

    it('workBreakdownExtendedColumns should be empty when estimateWbsTrees$ is empty', () => {
      const stateService = TestBed.inject(StateService);
      stateService.estimateWbsTrees$ = of([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(0);
    });
  });

  it('ngOnDestroy set isAlive false', () => {
    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    expect(definitions.isAlive).toBeTruthy();
    definitions.ngOnDestroy();

    expect(definitions.isAlive).toBeFalsy();
  });

  it('formatWbsField should return workBreakdown1 if the default tree name is Work Breakdown', () => {
    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    const result = definitions.formatWbsField('Work Breakdown');
    expect(result).toEqual('workBreakdown1');
  });

  it('formatWbsField should return workBreakdown[x] with lowercase first letter if the default tree name is not Work Breakdown', () => {
    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
    const result = definitions.formatWbsField('WorkBreakdown2');
    expect(result).toEqual('workBreakdown2');
  });

  describe('attachments', () => {
    it('should hide the attachments columns when attachments are not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(false);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.attachments.visible).toBeFalsy();
    });

    it('should show the attachments columns when attachments are not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureLineItemAttachments$ = of(true);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.attachments.visible).toBeTruthy();
    });
  });

  describe('quantity', () => {
    it('should hide the quantityCountLength columns and show quantity column when quantityCountLength are not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(false);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.quantityCountLength.visible).toBeFalsy();
      expect(definitions.quantity.visible).toBeTruthy();
    });

    it('should show the quantityCountLength columns and hide quantity column when quantityCountLength are enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isQuantityColumnEnabled$ = of(true);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.quantityCountLength.visible).toBeTruthy();
      expect(definitions.quantity.visible).toBeFalsy();
    });
  });

  describe('origin filtering', () => {
    it('should apply with Origin=Manual on Manual filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Manual);

      expect(result).toEqual([['Origin', '=', Origin.Manual], 'or', ['Origin', '=', null]]);
    });

    it('should apply origin with same as selected value when not equal to Manual', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Model3D);

      expect(result).toEqual(['Origin', '=', '3D Model']);
    });
  });

  describe('drawingCalculateDisplayValue', () => {
    it('should display the drawingName from physicalDrawings for a line item with origin = Model3D', () => {
      const selectedEstimatePhysicalDrawings: PhysicalDrawing[] = [
        {
          id: '10',
          name: 'Physical Drawing 1',
        },
        {
          id: '20',
          name: 'Physical Drawing 2',
        },
      ];
      const lineItem = {
        origin: Origin.Model3D,
        drawingId: '20',
      };
      const stateService = TestBed.inject(StateService);
      stateService.allDrawings$ = of([]);
      stateService.selectedEstimatePhysicalDrawings$ = of(selectedEstimatePhysicalDrawings);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual(selectedEstimatePhysicalDrawings[1].name);
    });

    it('should display the drawingName from drawings state if it exists', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
        },
        {
          id: '2',
          name: 'Drawing2',
        },
        {
          id: '3',
          name: 'Drawing3',
        },
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '2',
      };
      const stateService = TestBed.inject(StateService);
      stateService.allDrawings$ = of(drawings);
      stateService.selectedEstimatePhysicalDrawings$ = of(<any>{});

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual(drawings[1].name);
    });

    it('should display No drawing if drawing was deleted', () => {
      const drawings: Drawing[] = [
        <any>{
          id: '1',
          name: 'Drawing1',
        },
      ];
      const lineItem = {
        origin: Origin.Manual,
        drawingId: '20',
      };
      const stateService = TestBed.inject(StateService);
      stateService.allDrawings$ = of(drawings);
      stateService.selectedEstimatePhysicalDrawings$ = of(<any>{});
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('No drawing');

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.drawingCalculateDisplayValue(lineItem);

      expect(result).toEqual('No drawing');
    });
  });

  describe('drawingFilterExpression', () => {
    [
      { value: 't', expectedQuery: [['drawingId', '=', '2'], 'or', ['drawingId', '=', '3']] },
      {
        value: 'rawing',
        expectedQuery: [
          [
            ['!', ['drawingId', '=', '1']],
            'and',
            ['!', ['drawingId', '=', '2']],
            'and',
            ['!', ['drawingId', '=', '3']],
            'and',
            ['!', ['drawingId', '=', '4']],
          ],
          'or',
          ['drawingId', '=', '1'],
          'or',
          ['drawingId', '=', '4'],
        ],
      },
    ].forEach((testCase) => {
      it('should return a query with all drawing ids which contain in name the searched value', () => {
        const drawings: Drawing[] = [
          <any>{
            id: '1',
            name: 'Drawing 1',
            estimateId: '4',
          },
          {
            id: '2',
            name: 'Auto',
            estimateId: '4',
          },
          {
            id: '3',
            name: 'Note',
            estimateId: '4',
          },
          {
            id: '4',
            name: 'No drawing',
            estimateId: '4',
          },
        ];
        const stateService = TestBed.inject(StateService);
        stateService.allDrawings$ = of(drawings);
        stateService.selectedEstimatePhysicalDrawings$ = of(<any>{});

        const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        const result = definitions.drawingFilterExpression(testCase.value);

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });

  [true, false].forEach((featureEnabled) =>
    describe(`$ Price and labor feature flag is ${featureEnabled ? 'enabled' : 'disabled'}`, () => {
      let definitions: TakeoffAuditTrailGridColumnDefinition;
      beforeEach(() => {
        const stateService = TestBed.inject(StateService);
        stateService.splitPriceAndLaborUnitEnabled$ = of(featureEnabled);
        definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      });

      it(`$should ${featureEnabled ? 'display' : 'not display'} the price unit column`, () => {
        expect(definitions.priceUnit.visible).toEqual(featureEnabled);
      });

      it(`$should ${featureEnabled ? 'display' : 'not display'} the labor unit column`, () => {
        expect(definitions.laborUnit.visible).toEqual(featureEnabled);
      });

      it(`$should ${featureEnabled ? 'not display' : 'display'} the priceLaborUnit column`, () => {
        expect(definitions.pricePerUnit.visible).toEqual(!featureEnabled);
      });
    })
  );

  describe('countFilterExpression', () => {
    [
      {
        value: ['quantity', '=', '2'],
        expectedQuery: [['quantity', '=', '2'], 'and', ['measureType', '=', 'count']],
      },
      {
        value: ['quantity', '>', '4'],
        expectedQuery: [['quantity', '>', '4'], 'and', ['measureType', '=', 'count']],
      },
    ].forEach((testCase) => {
      it('should return a query with all items that fill initial condition and have measure type count', () => {
        const definitions = <any>TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        definitions.count.defaultCalculateFilterExpression = <any>{
          apply() {
            return testCase.value;
          },
        };
        const result = definitions.count.calculateFilterExpression();

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });

  describe('lengthFilterExpression', () => {
    [
      {
        value: ['quantity', '=', '2'],
        expectedQuery: [['quantity', '=', '2'], 'and', ['measureType', '=', 'length']],
      },
      {
        value: ['quantity', '>', '4'],
        expectedQuery: [['quantity', '>', '4'], 'and', ['measureType', '=', 'length']],
      },
    ].forEach((testCase) => {
      it('should return a query with all items that fill initial condition and have measure type length', () => {
        const definitions = <any>TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
        definitions.length.defaultCalculateFilterExpression = <any>{
          apply() {
            return testCase.value;
          },
        };
        const result = definitions.length.calculateFilterExpression();

        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });
  describe('length/count custom validation', () => {
    it('should return false when quantity is zero', () => {
      const eventArg = <any>{
        value: 0,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeFalsy();
    });

    it('should return true when quantity is not zero', () => {
      const eventArg = <any>{
        value: 45,
      };

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.validateQuantity(eventArg);
      expect(result).toBeTruthy;
    });
  });
});
