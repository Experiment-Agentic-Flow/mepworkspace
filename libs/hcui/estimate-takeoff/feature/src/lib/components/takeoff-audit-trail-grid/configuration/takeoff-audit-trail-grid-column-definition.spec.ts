import { TestBed } from '@angular/core/testing';
import { Catalog, Origin, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import {
  DiscountMultiplierCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
  QuantityCellTemplateComponent,
  SourceCellTemplateComponent,
  WorkBreakdownCellTemplateComponent,
  WorkBreakdownEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import {
  WbsAuditTrailExtendedCellTemplateComponent,
  WbsExtendedEditCellTemplateComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';

describe('TakeoffAuditTrailGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };
    const stateServiceStub = MockService(StateService, {
      isFeatureProWbsEnabled$: of(),
      estimateWbsTrees$: of(),
      isAutomaticFittingsEnabled$: of(),
      featureLineItemAttachments$: of()
    });

    TestBed.configureTestingModule({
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
        propertyName: 'workBreakdown',
        expected: {
          dataField: 'workBreakdown1',
          alignment: 'left',
          customCellTemplate: {
            templateName: 'workBreakdownTemplate',
            component: WorkBreakdownCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'workBreakdownEditTemplate',
            component: WorkBreakdownEditCellTemplateComponent,
          },
          allowSorting: false,
          allowEditing: true,
          allowFiltering: true,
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

  describe('workBreakdown columns when isFeatureProWbsEnabled', () => {
    it('workBreakdownExtendedColumns should contain workBreakdown columns based on estimateWbsTrees$', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isFeatureProWbsEnabled$ = of(true);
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
      stateService.isFeatureProWbsEnabled$ = of(true);
      stateService.estimateWbsTrees$ = of([]);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(0);
    });

    it('workBreakdownExtendedColumns should be empty when isFeatureProWbsEnabled$ is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isFeatureProWbsEnabled$ = of(false);
      const wbsTreeList: WorkBreakdownTree[] = [
        <WorkBreakdownTree>{
          id: '1232-1312-3123-4587',
          name: 'Work Breakdown',
        },
      ];
      stateService.estimateWbsTrees$ = of(wbsTreeList);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdownExtendedColumns).toBeDefined();
      expect(definitions.workBreakdownExtendedColumns.length).toEqual(0);
    });

    it('should set workBreakdown column visible:false and different dataField name when isFeatureProWbsEnabled$ is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isFeatureProWbsEnabled$ = of(true);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdown.visible).toBeFalsy();
      expect(definitions.workBreakdown.dataField).toEqual('wbsProNotUsedColumn');
    });

    it('should set workBreakdown column visible:true and not set different dataField name when isFeatureProWbsEnabled$ is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isFeatureProWbsEnabled$ = of(false);

      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

      expect(definitions.workBreakdown.visible).toBeTruthy();
      expect(definitions.workBreakdown.dataField).toEqual('workBreakdown1');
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

  it('should set origin column visible:true when isAutomaticFittingsEnabled$ is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isAutomaticFittingsEnabled$ = of(true);

    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

    expect(definitions.origin.visible).toBeTruthy();
  });

  it('should set origin column visible:false when isAutomaticFittingsEnabled$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isAutomaticFittingsEnabled$ = of(false);

    const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);

    expect(definitions.origin.visible).toBeFalsy();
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

  describe('origin filtering', () => {
    it('should apply with Origin=Manual on Manual filtering', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Manual);

      expect(result).toEqual([['Origin', '=', Origin.Manual], 'or', ['Origin', '=', null]]);
    });

    it('should apply catalog with same as selected value when not equal to Custom Assembly or Custom Items', () => {
      const definitions = TestBed.inject(TakeoffAuditTrailGridColumnDefinition);
      const result = definitions.originFilterExpression(Origin.Model3D);

      expect(result).toEqual(['Origin', '=', '3D Model']);
    });
  });
});
