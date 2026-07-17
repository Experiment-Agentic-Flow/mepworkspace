import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentHeader,
  EstimateItemParentFooter,
} from './estimate-item';
import { Estimate } from './estimate';
import { CostItem } from './cost-item';
import { CostItemBase } from './cost-item-base';
import { CostType } from './cost-type';
import { WbsItem } from './WbsItem';
import { EstimateDataSource } from './estimate-data-source';
import { EstimatingEntity } from './estimating-entity';
import { FieldPath, RepositoryById, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TestBed } from '@angular/core/testing';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { of } from 'rxjs';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import {
  AddSubtractZero,
  CombineLikeItemsInfo,
  ViewGroupEndRow,
  ViewGroupRow,
  ViewRecGroupType,
  ViewRow,
  ViewSortInfo,
} from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsType } from './WbsType';
import { WbsHierarchy } from './WbsHierarchy';
import { TypeId } from './TypeId';
import { KeyQuantityType } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { CostCategory, CostItemFlags, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';

describe('EstimateItem', () => {
  let estimate: Estimate;
  let estimateItem: EstimateItem;

  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  const ftDto = new UnitDto();
  ftDto.code = 'ft';
  ftDto.name = 'Feet';
  ftDto.unitTypeId = '1';

  const ydDto = new UnitDto();
  ydDto.code = 'yd';
  ydDto.name = 'Yards';
  ydDto.unitTypeId = '1';

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes([ftDto, ydDto], [unitTypeDto], 'Number');

  const formulaServiceStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  const formulaRepositoryStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormulasModule,
      ],
      providers: [
        TranslocoHelper.provide(),
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    estimate = new Estimate('', '');
    EstimateDataSource.buildMockEstimate(estimate);
    estimate.units = repositoryByKeyForUnits;
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      // no id given
      //estimateItem = new EstimateItem(estimate.id);
      //expect(estimateItem).toBeTruthy();

      // id given
      estimateItem = new EstimateItem(estimate.id, 'testid');
      expect(estimateItem).toBeTruthy();
      expect(estimateItem.code).toBeDefined();
    });
  });

  describe('defaultRecord', () => {
    it('default record', () => {
      // COVERAGE_ONLY
      expect(EstimateItem.defaultRecord()).toBeDefined();
      EstimateItem.resetDefaults();
      expect(EstimateItem.defaultObject()).toBeDefined();

      let subject = new EstimateItem('eid', 'id');
      EstimateItem.resetDefaults();
      expect(subject.defaultObjectKeys()).toBeDefined();
    });
  });

  describe('initialize', () => {
    it('should reset takeoffQuantityMultiplier to 1 when value is 0 but preserve non-zero values', () => {
      estimateItem = new EstimateItem(estimate.id, 'testid');
      estimateItem.takeoffQuantityMultiplier = 0;
      estimateItem.unitTestAccessToInititalize();

      expect(estimateItem.takeoffQuantityMultiplier).toBe(1);

      estimateItem.takeoffQuantityMultiplier = 2;
      estimateItem.unitTestAccessToInititalize();
      expect(estimateItem.takeoffQuantityMultiplier).toBe(2);
    });
  });

  describe('general', () => {
    it('should set total to 0 when setFieldValue is called and handle undefined costItemsByCode entries', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      const recs = estimate.estimateItems.getAll();

      const item = recs[0];
      item.setFieldValue(FieldPath.nameof<EstimateItem>('takeoffQuantity'), 0);

      const costItems = item.getCostItemsAsArray();
      item.completeCostItems();

      item.getCostItemsAsArray()[0].rate = undefined;
      item.completeCostItems();

      costItems.forEach((ci) => {
        ci.conversion = 0;
        ci.unitCost = 0;
        ci.rate = 0;
        ci.quantity = 0;
      });

      if (costItems.length) {
        const ci = costItems[0];
        ci.conversion = 10;
        ci.unitCost = 0;
        ci.rate = 20;
        ci.quantity = 0;
      }

      item.setFieldValue(FieldPath.nameof<EstimateItem>('total'), 0);
      expect(item.total).toEqual(0);
      expect(item.takeoffQuantity).toEqual(0);

      const costType = estimate.costTypes.getAll()[0];
      const fieldName = EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything';
      item.setFieldValue(fieldName, 0);
      item.setFieldValue(EstimateItem.nameof('costItemsByCode') + '.None.anything', 0);

      item.costItemsByCode[costType.code] = undefined;
      item.setFieldValue(fieldName, 0);
    });
  });

  describe('removeWbsItemByCode', () => {
    it('remove/add repo item WbsItem', () => {
      // COVERAGE_ONLY
      const recs = estimate.estimateItems.getAll();

      const item = recs.find((i) => i.getWbsItemsAsArray().length > 0);
      const wbsItems = item.getWbsItemsAsArray();

      // Coverage
      const wbsItem = wbsItems[0];
      wbsItem.wbsType.code = undefined;
      item.removeWbsItemByCode(wbsItem);
      item.updateWbsItemByCode(wbsItem);

      wbsItem.wbsType = undefined;
      item.removeWbsItemByCode(wbsItem);
    });
  });

  describe('toDto', () => {
    it('should not copy over grossTotal and grossUnitCost', () => {
      const subject = new EstimateItem('est-id', 'item-id');
      subject.grossUnitCost = 10;
      subject.grossTotal = 100;
      const dto = subject.toDto();

      const grossTotal: number = dto[EstimateItem.nameof('grossTotal')];
      const grossUnitCost: number = dto[EstimateItem.nameof('grossUnitCost')];
      expect(grossTotal).toBeUndefined();
      expect(grossUnitCost).toBeUndefined();
    });

    it('should serialize description correctly when calling toDto', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      estimate.wbsTypes.getAll()[2].wbsHierarchy = undefined;
      let dto = subject.toDto();

      const dtoExpected: string = dto[EstimateItem.nameof('description')];
      expect(subject.description).toEqual(dtoExpected);

      subject.costs = { ['code']: new CostItemBase('est1', '1') };
      subject.wbsItemsByCode = { ['wbs']: new WbsItem('est1', '1') };
      dto = subject.toDto();
      expect(subject.description).toEqual(dtoExpected);
    });

    it('should allow undefined description in sparse mode and handle ViewGroupEndRow collapsed toggle', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      subject.description = undefined;
      const dto = subject.toDto(true);

      let dtoExpected;
      expect(subject.description).toEqual(dtoExpected);

      const viewRowEnd = new ViewGroupEndRow();
      viewRowEnd.toggleCollapsed();
      expect(viewRowEnd.isGroupRow).toBeTruthy();
      expect(viewRowEnd.isCollapsableGroupRow).toBeFalsy();
      viewRowEnd.groupHeaderRow = new ViewGroupRow();
      viewRowEnd.toggleCollapsed();
      expect(viewRowEnd.groupHeaderRow.isCollapsed).toBeFalsy();
    });

    it('should serialize description correctly when costItemsByCode is undefined', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      let dto = subject.toDto();

      const dtoExpected: string = dto[EstimateItem.nameof('description')];

      subject.costItemsByCode = undefined;
      dto = subject.toDto();

      expect(subject.description).toEqual(dtoExpected);
    });
  });

  describe('fromDto', () => {
    it('should replace description from dto when non-sparse', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      const dto = subject.toDto();

      subject.description = 'goodbye';
      dto[EstimateItem.nameof('description')] = 'hello';

      subject.fromDto(dto, false);
      expect(subject.description).toEqual('hello');
    });

    it('should reset description to default when dto value is undefined in non-sparse mode', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      const dto = subject.toDto();

      subject.description = 'goodbye';
      dto[EstimateItem.nameof('description')] = undefined;
      subject.fromDto(dto, false);
      expect(subject.description).toEqual('');
    });

    it('should preserve existing description when dto value is undefined in sparse mode', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];
      const dto = subject.toDto();

      subject.description = 'goodbye';
      dto[EstimateItem.nameof('description')] = undefined;
      subject.fromDto(dto, true);
      expect(subject.description).toEqual('goodbye');
    });
  });

  describe('toJSON', () => {
    it('should do toJSON on estimateItem', () => {
      const recs = estimate.estimateItems.getAll();

      const subject = recs[0];

      let json = subject.toJSON();

      expect(json[EstimateItem.nameof('isCombinedTotalItem')]).toBe(false);
      expect(json[EstimateItem.nameof('isAssemblyHeader')]).toBe(false);
      expect(json[EstimateItem.nameof('isAssemblyFooter')]).toBe(false);
      expect(json[EstimateItem.nameof('isAssemblyMember')]).toBe(false);
      expect(json[EstimateItem.nameof('isAssemblyHeaderOrFooter')]).toBe(false);

      let combined = new EstimateItemGroupRow(estimate, '1');
      combined.groupType = ViewRecGroupType.CombinedTotal;

      json = combined.toJSON();
      expect(json[EstimateItem.nameof('isCombinedTotalItem')]).toBe(true);

      let header = new EstimateItemParentHeader(estimate, '1');
      header.assemblyHeaderId = '1';
      header.assemblyMemberId = '';
      header.isAssemblyHeader = true;
      json = header.toJSON();
      expect(json[EstimateItem.nameof('isAssemblyHeader')]).toBe(true);
      expect(json[EstimateItem.nameof('isAssemblyHeaderOrFooter')]).toBe(true);

      let footer = new EstimateItemParentFooter(estimate, '1');
      footer.assemblyHeaderId = '1';
      json = footer.toJSON();

      expect(json[EstimateItem.nameof('isAssemblyFooter')]).toBe(true);
      expect(json[EstimateItem.nameof('isAssemblyHeaderOrFooter')]).toBe(true);

      let member = new EstimateItem(estimate, '1');
      member.assemblyHeaderId = '1';
      member.assemblyMemberId = '1';
      member.isAssemblyMember = true;
      json = member.toJSON();
      expect(json[EstimateItem.nameof('isAssemblyMember')]).toBe(true);
    });
  });

  describe('createCostItem', () => {
    it('should return undefined when costType is undefined or estimate is undefined and create item otherwise', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getCostItemsAsArray().length > 0);
      expect(item.createCostItem(undefined)).toBeUndefined();

      const costType = estimate.costTypes.getAll()[0];
      const backup = item.estimate;
      item.estimate = undefined;
      expect(item.createCostItem(costType)).toBeUndefined();

      item.estimate = backup;
      expect(item.createCostItem(costType)).toBeDefined();

      let clone = item.clone();
      clone.id = '2';

      // else path
      item.costItemsByCode = undefined;
      item.wbsItemsByCode = undefined;
      clone = item.clone();
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should update takeoffQuantity and adjusted quantities when recalculating on field changes', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getCostItemsAsArray().length > 0);

      // costItemsByCode
      item.recalcOnFieldChange('costItemsByCode.Labor.quantity', 2, 1);
      // else path
      item.takeoffQuantityAdjusted = 1;
      item.recalcOnFieldChange('costItemsByCode.Labor.quantity', 2, 1);
      item.recalcOnFieldChange('costItemsByCode.code.unit', 2, 1);

      // takeoffQuantityXXX
      item.takeoffQuantity = 0;
      item.takeoffQuantityMultiplier = 1;
      item.takeoffQuantityAdjusted = 1;
      item.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantityAdjusted'), undefined, 0);
      expect(item.takeoffQuantity).toEqual(1);

      item.takeoffQuantityMultiplier = 0;
      item.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantityAdjusted'), undefined, 0);
      expect(item.takeoffQuantityAdjusted).toEqual(0);

      item.takeoffQuantity = 0;
      item.takeoffQuantityMultiplier = 1;
      item.takeoffQuantityAdjusted = 1;
      item.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantityMultiplier'), undefined, 0);
      expect(item.takeoffQuantityAdjusted).toEqual(0);
    });
  });

  describe('recalcOnFieldChange - total and unit changes', () => {
    it('should recalc on total change', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getCostItemsAsArray().length > 0);

      item.takeoffQuantity = 0;
      item.takeoffQuantityMultiplier = 1;
      item.takeoffQuantityAdjusted = 0;

      item.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantity'), undefined, 0);
      let costItems = item.getCostItemsAsArray();

      costItems.forEach((ci) => {
        ci.conversion = 0;
        ci.unitCost = 0;
        ci.rate = 0;
        ci.total = 0;
      });

      item.takeoffQuantity = 10;
      item.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantity'), undefined, item.takeoffQuantity);

      expect(item.total).toEqual(0);

      item.total = 20;
      item.recalcOnFieldChange(EstimateItem.nameof('total'), undefined, item.total);

      expect(item.total).toEqual(20);

      costItems = item.getCostItemsAsArray();
      const costItem = costItems.find((ci) => ci.total !== 0);

      // TODO: Fix it
      //expect(costItem).toBeTruthy();

      /*const fnUnitCost = EstimateItem.composeCostItemFieldName(costItems[0], CostItem.nameof("unitCost"));
        expect(fnUnitCost).toBeTruthy();
        if (costItem) {
            costItem.unitCost = 99;
            item.recalcOnFieldChange(fnUnitCost, undefined, costItem.unitCost);
        }*/

      costItem.rate = 1;
      item.recalcOnFieldChange(EstimateItem.nameof('takeoffUnit'), 'ft', 'yd');
      item.recalcOnFieldChange(EstimateItem.nameof('totalUnitCost'), undefined, item.total);
      EstimateItem.recalcOnFieldChange(item, EstimateItem.nameof('takeoffUnit'), 'ft', 'yd');
    });
  });

  describe('fieldChangeRequiresRecalc', () => {
    it('should return false for non-total fields and true for total field when checking recalc requirement', () => {
      const recs = estimate.estimateItems.getAll();
      const codeFieldName = EstimateItem.nameof('code');
      const item = recs.find((i) => i.getCostItemsAsArray().length > 0);
      expect(item.fieldChangeRequiresRecalc(codeFieldName)).toBe(false);
      expect(item.fieldChangeRequiresRecalc('total')).toBe(true);
      expect(item.fieldChangeRequiresRecalc(EstimateItem.nameof('takeoffQuantity'))).toBe(true);
      expect(item.fieldChangeRequiresRecalc(EstimateItem.nameof('description'))).toBe(false);

      const estimateEntity = new EstimatingEntity(estimate, '1', '1');
      expect(EstimateItem.fieldChangeRequiresRecalc(estimateEntity, codeFieldName)).toBe(false);
      expect(EstimateItem.fieldChangeRequiresRecalc(estimateEntity, 'total')).toBe(true);
    });
  });

  describe('fieldChangeAllowed', () => {
    it('should return true when code field is changed via CellEdit', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      expect(item.fieldChangeAllowed('code', ChangeMethod.CellEdit)).toBeTruthy();
    });

    it('should check fieldChangeAllowed on item fields that should fail', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      expect(item.fieldChangeAllowed('grossTotal', ChangeMethod.CellEdit)).toBe(false);
      expect(item.fieldChangeAllowed('grossUnitCost', ChangeMethod.CellEdit)).toBe(false);
      expect(item.fieldChangeAllowed('createdOn', ChangeMethod.CellEdit)).toBe(false);
      expect(item.fieldChangeAllowed('lastModifiedOn', ChangeMethod.CellEdit)).toBe(false);
      expect(item.fieldChangeAllowed('isActive', ChangeMethod.CellEdit)).toBe(false);

      item.isAssemblyMember = false;
      item.isAssemblyHeader = false;
      expect(item.fieldChangeAllowed('formulaName', ChangeMethod.CellEdit)).toBe(true);
      item.isAssemblyMember = true;
      item.isAssemblyHeader = false;
      expect(item.fieldChangeAllowed('formulaName', ChangeMethod.CellEdit)).toBe(false);
      item.isAssemblyMember = false;
      item.isAssemblyHeader = true;
      expect(item.fieldChangeAllowed('formulaName', ChangeMethod.CellEdit)).toBe(false);
    });

    describe('fieldChangeAllowed on combine total item fields', () => {
      let recs: EstimateItem[];
      let costTypeLabor: CostType;
      let costTypeMaterial: CostType;
      let item: EstimateItemGroupRow;

      beforeEach(() => {
        recs = estimate.estimateItems.getAll();
        costTypeLabor = estimate.costTypes.find((ct) => ct.costCategory === CostCategory.Labor);
        costTypeMaterial = estimate.costTypes.find((ct) => ct.costCategory === CostCategory.Material);
        item = new EstimateItemGroupRow(estimate, '@combined-total-id', ViewRecGroupType.CombinedTotal);
        item.childItems = [recs[0], recs[1], recs[2]];
        item.childItems[0].createCostItem(costTypeLabor);
        item.childItems[1].createCostItem(costTypeLabor);
        item.childItems[2].createCostItem(costTypeLabor);
        item.childItems[0].createCostItem(costTypeMaterial);
        item.childItems[1].createCostItem(costTypeMaterial);
        item.childItems[2].createCostItem(costTypeMaterial);
      });

      it('should check for disallowed estimateItem fields', () => {
        const alwaysDisallowed = [
          'grossTotal',
          'grossUnitCost',
          'createdOn',
          'lastModifiedOn',
          'isActive',
          'quantityAdjusted',
          'quantity',
          'total',
          'totalAdjusted',
        ];

        alwaysDisallowed.forEach((fieldName) => {
          expect(item.fieldChangeAllowed(fieldName, ChangeMethod.CellEdit)).toBe(false);
        });
      });

      it('should check for allowed estimateItem fields', () => {
        const alwaysAllowed = ['takeoffUnit', 'description', 'partNumber', 'priceCode', 'code'];

        alwaysAllowed.forEach((fieldName) => {
          expect(item.fieldChangeAllowed(fieldName, ChangeMethod.CellEdit)).toBe(true);
        });
      });

      it('should check wbsItem fields', () => {
        const alwaysAllowedWbsItem = [WbsItem.nameof('code'), WbsItem.nameof('name'), undefined];

        alwaysAllowedWbsItem.forEach((fieldName) => {
          const wiFieldName = EstimateItem.composeWbsItemFieldName('testwbs', fieldName);
          expect(item.fieldChangeAllowed(wiFieldName, ChangeMethod.CellEdit)).toBe(true);
        });
      });

      it('should check basic costItem fields labor', () => {
        const alwaysDisallowedCostItem = [
          CostItem.nameof('grossTotal'),
          CostItem.nameof('grossUnitCost'),
          CostItem.nameof('isCostItemPopulated'),
          CostItem.nameof('quantity'),
          CostItem.nameof('quantityAdjusted'),
          CostItem.nameof('total'),
          CostItem.nameof('totalAdjusted'),
          CostItem.nameof('code'),
          CostItem.nameof('conversionUnit'),
        ];

        alwaysDisallowedCostItem.forEach((fieldName) => {
          const ciFieldName = EstimateItem.composeCostItemFieldName(costTypeLabor, fieldName);
          expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);
        });
      });

      it('should check basic costItem fields material', () => {
        const alwaysDisallowedCostItem = [
          CostItem.nameof('grossTotal'),
          CostItem.nameof('grossUnitCost'),
          CostItem.nameof('isCostItemPopulated'),
          CostItem.nameof('total'),
          CostItem.nameof('totalAdjusted'),
          CostItem.nameof('code'),
          CostItem.nameof('conversionUnit'),
        ];

        alwaysDisallowedCostItem.forEach((fieldName) => {
          const ciFieldName = EstimateItem.composeCostItemFieldName(costTypeMaterial, fieldName);
          expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);
        });
      });

      it('should check rate field', () => {
        item.childItems.forEach((child) => {
          child.createCostItem(costTypeLabor);
          child.costItemsByCode[costTypeLabor.code].rate = 10;
        });

        let ciFieldName = EstimateItem.composeCostItemFieldName(costTypeLabor, 'rate');
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(true);

        item.childItems[0].costItemsByCode[costTypeLabor.code].rate = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);
        item.childItems[0].costItemsByCode[costTypeLabor.code].rate = 10;
        item.childItems[1].costItemsByCode[costTypeLabor.code].rate = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);

        // missing property is treated as 0
        item.childItems.forEach((child) => {
          delete child.costItemsByCode[costTypeLabor.code].rate;
        });

        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(true);
      });

      it('should check rateAdjusted field', () => {
        let ciFieldName = EstimateItem.composeCostItemFieldName(costTypeLabor, 'rateAdjusted');
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(true);

        item.childItems[0].costItemsByCode[costTypeLabor.code].rateAdjusted = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);

        item.childItems[0].costItemsByCode[costTypeLabor.code].rateAdjusted = 10;
        item.childItems[1].costItemsByCode[costTypeLabor.code].rateAdjusted = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);

        item.childItems.forEach((child) => {
          delete child.costItemsByCode[costTypeLabor.code].rateAdjusted;
        });

        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(true);

        item.childItems.forEach((child) => {
          child.costItemsByCode[costTypeLabor.code].rateAdjusted = 10;
        });

        item.childItems[0].costItemsByCode[costTypeLabor.code].costAdjustment = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);

        item.childItems[0].costItemsByCode[costTypeLabor.code].costAdjustment = 10;
        item.childItems[0].costItemsByCode[costTypeLabor.code].costAdjustment = 11;
        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(false);

        // missing property is treated as 0
        item.childItems.forEach((child) => {
          delete child.costItemsByCode[costTypeLabor.code].costAdjustment;
          delete child.costItemsByCode[costTypeLabor.code].costAdjustmentMethod;
        });

        expect(item.fieldChangeAllowed(ciFieldName, ChangeMethod.CellEdit)).toBe(true);
      });
    });
  });

  describe('isUnassignedField', () => {
    it('should identify unassigned wbsItem fields and reject assigned fields', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs.find((i) => i.getCostItemsAsArray().length > 0);
      item.description = 'item';

      item.copyFieldValue(item, 'description');
      expect(item.isUnassignedField('description')).toBeFalsy();
      item.description = undefined;

      expect(item.isUnassignedField('wbsItemsByCode.Task.code')).toBeTruthy();
    });
  });

  describe('copyFieldValue', () => {
    it('should copy field value correctly from source to destination item', () => {
      const recs = estimate.estimateItems.getAll();
      const itemSrc = recs.find((i) => i.getCostItemsAsArray().length > 0);
      const itemDst = recs[1];

      itemSrc.description = 'item';
      itemDst.description = 'test';
      itemDst.copyFieldValue(itemSrc, 'description');
      expect(itemDst.description).toEqual('item');

      itemSrc.description = 'item';
      itemDst.description = 'test';
      EstimateItem.copyFieldValueFromTo(itemDst, itemSrc, 'description');
      expect(itemDst.description).toEqual('item');

      const wbsType = estimate.wbsTypes.getAll()[0];
      const fieldName = EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.anything';
      EstimateItem.orderOverride(itemDst, fieldName, DataType.String, 0);

      itemDst.wbsItemsByCode[wbsType.code] = undefined;
      EstimateItem.orderOverride(itemDst, fieldName, DataType.String, 0);
      EstimateItem.copyFieldValueFromTo(itemDst, itemSrc, fieldName);
    });
  });

  describe('recalcOnFieldChange', () => {
    //TODO FIX: TypeError: Cannot read property 'costItemsByCode' of null
    xit('recalcOnFieldChange - cost', () => {
      const recs = estimate.estimateItems.getAll();
      const laborItem = recs.find(
        (r) => r.costItemsByCode['Labor'] !== undefined && r.getCostItemsAsArray().length === 1
      );
      const laborCostItem = laborItem.costItemsByCode['Labor'];

      laborCostItem.clearCalculationValues();
      laborItem.takeoffQuantity = 0;
      laborItem.takeoffQuantityMultiplier = 1;
      laborItem.takeoffQuantityAdjusted = 0;

      /*const fnRate = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("rate"));
        const fnConversion = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversion"));
        const fnConversionAdj = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("conversionAdjusted"));
        const fnQuantity = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("quantity"));
        const fnUnitCost = EstimateItem.composeCostItemFieldName(laborCostItem, CostItem.nameof("unitCost"));

        // test changing rate
        laborCostItem.rate = 20;
        laborItem.recalcOnFieldChange(fnRate, undefined, laborCostItem.rate);
        laborCostItem.conversion = 5;
        laborItem.recalcOnFieldChange(fnConversion, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate*laborCostItem.conversion);*/

      // test changing takeoff qty
      laborItem.takeoffQuantity = 7;
      laborItem.recalcOnFieldChange(EstimateItem.nameof('takeoffQuantity'), undefined, laborItem.takeoffQuantity);
      expect(laborCostItem.total).toBe(laborItem.takeoffQuantity * laborCostItem.unitCost);

      // test changing takeoff multiplier
      laborItem.takeoffQuantityMultiplier = 2;
      laborItem.recalcOnFieldChange(
        EstimateItem.nameof('takeoffQuantityMultiplier'),
        undefined,
        laborItem.takeoffQuantity
      );
      expect(laborItem.takeoffQuantityAdjusted).toBe(laborItem.takeoffQuantity * laborItem.takeoffQuantityMultiplier);
      expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);

      // test changing takeoff qty adjusted
      laborItem.takeoffQuantityAdjusted = 10;
      laborItem.recalcOnFieldChange(
        EstimateItem.nameof('takeoffQuantityAdjusted'),
        undefined,
        laborItem.takeoffQuantity
      );
      expect(laborItem.takeoffQuantity).toBe(laborItem.takeoffQuantityAdjusted / laborItem.takeoffQuantityMultiplier);

      // test that itm totals align with cost totals
      expect(laborItem.totalUnitCost).toBe(laborCostItem.unitCost);
      expect(laborItem.total).toBe(laborCostItem.total);

      // test changing conversion
      /*
        laborCostItem.conversion = 11;
        laborItem.recalcOnFieldChange(fnConversion, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);


        laborCostItem.conversionAdjusted += 3;
        laborItem.recalcOnFieldChange(fnConversionAdj, undefined, laborCostItem.conversion);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.total).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);


        // test changing quantity
        laborCostItem.quantity += 27;
        laborItem.recalcOnFieldChange(fnQuantity, undefined, laborCostItem.quantity);
        expect(laborCostItem.conversion).toBe(laborCostItem.quantity * laborItem.takeoffQuantityAdjusted);
        expect(laborCostItem.unitCost).toBe(laborItem.takeoffQuantityAdjusted * laborCostItem.unitCost);
        expect(laborCostItem.calculationIsConsistent).toBe(true);

        // test changing unitCost
        laborCostItem.unitCost += 10;
        laborItem.recalcOnFieldChange(fnUnitCost, undefined, laborCostItem.unitCost);
        expect(laborCostItem.unitCost).toBe(laborCostItem.rate * laborCostItem.conversionAdjusted);
        expect(laborCostItem.calculationIsConsistent).toBe(true);
        */
    });
  });

  describe('getCostItemsAsArray', () => {
    it('should return cost items when costItemsByCode exists and empty array when undefined', () => {
      const recs = estimate.estimateItems.getAll();

      const item = recs[0];

      let cis = item.getCostItemsAsArray();
      expect(cis.length).toBeGreaterThan(0);
      expect(cis.every((ci) => ci instanceof CostItem)).toBe(true);

      item.costItemsByCode = undefined;
      cis = item.getCostItemsAsArray();
      expect(cis.length).toBe(0);
    });
  });

  describe('getCostItemAndFieldName', () => {
    it('should return undefined for invalid paths and correct cost item for valid costItemsByCode path', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      const costType = estimate.costTypes.getAll()[0];

      // must have more than two parts
      let found = item.getCostItemAndFieldName('dummy.dummy');
      expect(found).toBeFalsy();

      // first part shoule be costItemsByCode
      found = item.getCostItemAndFieldName('dummy.dummy.dummy');
      expect(found).toBeFalsy();

      // first part costItemsByCode
      found = item.getCostItemAndFieldName(EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything');
      expect(found).toBeTruthy();
      expect(found.fieldName).toBe('anything');
      expect(found.costItem).toBeTruthy();

      item.costItemsByCode = undefined;
      const foundUndefined = item.getCostItemAndFieldName(
        EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything'
      );
      expect(foundUndefined.costItem).toBeFalsy();
    });
  });

  describe('getCostItemAndTypeFromFieldName', () => {
    it('should return correct costItem and type for valid costItemsByCode path', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      const costType = estimate.costTypes.getAll()[0];

      // must have more than two parts
      let found = item.getCostItemAndTypeFromFieldName('dummy');
      expect(found).toBeFalsy();

      // first part shoule be costItemsByCode
      found = item.getCostItemAndTypeFromFieldName('dummy.dummy');
      expect(found).toBeFalsy();

      // first part costItemsByCode
      found = item.getCostItemAndTypeFromFieldName(
        EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything'
      );
      expect(found).toBeTruthy();
      expect(found.fieldName).toBe('anything');

      item.costItemsByCode[costType.code] = new CostItem('', '');
      found = item.getCostItemAndTypeFromFieldName(
        EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything'
      );
      expect(found).toBeTruthy();

      found = item.getCostItemAndTypeFromFieldName(EstimateItem.nameof('costItemsByCode') + '.' + 'junk' + '.anything');
      expect(found.costItem).toBeFalsy();

      item.estimate = undefined;
      found = item.getCostItemAndTypeFromFieldName(
        EstimateItem.nameof('costItemsByCode') + '.' + costType.code + '.anything'
      );
      expect(found).toBeFalsy();
    });
  });

  describe('getWbsItemAndFieldName', () => {
    it('should return correct wbsItem for valid wbsItemsByCode path', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      const wbsType = estimate.wbsTypes.getAll()[0];

      // must have more than two parts
      let found = item.getWbsItemAndFieldName('dummy.dummy');
      expect(found).toBeFalsy();

      // first part shoule be wbsItemsByCode
      found = item.getWbsItemAndFieldName('dummy.dummy.dummy');
      expect(found).toBeFalsy();

      // first part wbsItemsByCode
      found = item.getWbsItemAndFieldName(EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.anything');
      expect(found).toBeTruthy();

      item.wbsItemsByCode = undefined;
      found = item.getWbsItemAndFieldName(EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.anything');
      expect(found.wbsItem).toBeFalsy();
    });
  });

  describe('deleteCostItem', () => {
    it('should handle undefined costType code and undefined costType when deleting CostItem', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      const costItem = item.getCostItemsAsArray()[0];

      item.deleteCostItem(costItem);
      expect(item.getCostItemsAsArray().findIndex((x) => x.id === costItem.id)).toEqual(0);
      // else path
      costItem.costType.code = undefined;
      item.deleteCostItem(costItem);
      costItem.costType = undefined;
      item.deleteCostItem(costItem);
    });
  });

  describe('forceTakeoffQuantityToOne', () => {
    it('should force takeoffQuantity to 1 when takeoffQuantityMultiplier is 0 or undefined', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      item.takeoffQuantityMultiplier = 0;
      item.takeoffQuantity = 0;
      item.forceTakeoffQuantityToOne();
      expect(item.takeoffQuantity).toBeTruthy();

      item.takeoffQuantityMultiplier = undefined;
      item.takeoffQuantity = 0;
      item.forceTakeoffQuantityToOne();
      expect(item.takeoffQuantity).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should return correct values for basic item properties', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      expect(item.code).toBeTruthy();
      expect(item.orderFieldName).toEqual('order');
      expect(item.getChildItems()).toEqual([]);
      expect(item.hasChildItems).toBe(false);
      expect(item.typeDisplayName).toEqual('Estimate Item');

      item.childItems = [];
      expect(item.hasChildItems).toBe(false);
    });
  });

  describe('initializeCalculationValues', () => {
    it('should calculate takeoffQuantityAdjusted correctly based on quantity and multiplier', () => {
      const recs = estimate.estimateItems.getAll()[0];

      recs.takeoffQuantity = 15;
      recs.takeoffQuantityMultiplier = 1;
      EstimateItem.initializeCalculationValues(recs);

      expect(recs.takeoffQuantityAdjusted).toEqual(15);
      expect(recs.takeoffQuantityMultiplier).toEqual(1);

      recs.takeoffQuantity = 10;
      recs.takeoffQuantityMultiplier = 3;
      EstimateItem.initializeCalculationValues(recs);
      expect(recs.takeoffQuantityAdjusted).toEqual(30);

      recs.takeoffQuantityMultiplier = 0;
      recs.takeoffQuantity = undefined;
      EstimateItem.initializeCalculationValues(recs);
      expect(recs.takeoffQuantityAdjusted).toEqual(0);
      expect(recs.takeoffQuantityMultiplier).toEqual(1);
    });
  });

  describe('assignWbsItemByWbsTypeCode', () => {
    it('should work with normal items', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];
      const wbsType = estimate.wbsTypes.getAll()[0];
      const wbsItem = item.getWbsItemsAsArray()[0];
      let trackableChange: TrackableChangeUpdate;

      if (wbsType && wbsItem) {
        trackableChange = item.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
        expect(item.hasWbsItemByWbsTypeCode(wbsType.code)).toBeTruthy();
        expect(item.getWbsItemByWbsTypeCode(wbsType.code)).toEqual(wbsItem);
        expect(trackableChange.baseChangeFieldName).toEqual(EstimateItem.composeWbsItemFieldName(wbsItem));
      }

      if (wbsType) {
        trackableChange = item.assignWbsItemByWbsTypeCode(wbsType.code, undefined);

        const parent = <any>{ wbsType: { code: 'parentCode' } };
        const child = <any>{
          wbsType: { code: 'childCode' },
          parentWbsItem: parent,
        };
        item.assignWbsItemByWbsTypeCode(wbsType.code, child);
      }
    });

    it('should work with combined total items', () => {
      const item = new EstimateItemGroupRow(estimate, '@combined-total-id', ViewRecGroupType.CombinedTotal);
      const wbsType = estimate.wbsTypes.getAll()[0];
      const wbsItem = item.getWbsItemsAsArray()[0];
      let trackableChange: TrackableChangeUpdate;

      if (wbsType && wbsItem) {
        trackableChange = item.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
        expect(item.hasWbsItemByWbsTypeCode(wbsType.code)).toBeTruthy();
        expect(item.getWbsItemByWbsTypeCode(wbsType.code)).toEqual(wbsItem);
        expect(trackableChange.baseChangeFieldName).toBeFalsy();
      }
    });
  });

  describe('loadFromWorkBreakDownIds', () => {
    it('should load wbs items from workBreakDownIds and preserve takeoffQuantity', () => {
      const rec = estimate.estimateItems.getAll()[0];
      const wbsType = estimate.wbsTypes.getAll()[0];
      const wbsItem = estimate.wbsItems.getAll()[0];
      rec.takeoffQuantity = 15;
      rec.workBreakDownIds = { [wbsType.code]: wbsItem.id };

      rec.loadFromWorkBreakDownIds();

      expect(rec.getFieldValue('takeoffQuantity')).toEqual(15);
      expect(rec.getWbsItemsAsArray().length).toBeGreaterThan(0);
    });
  });

  describe('formulaName', () => {
    it('Coverage - formulaName', () => {
      // COVERAGE_ONLY
      estimateItem = new EstimateItem(estimate.id, 'testid');
      expect(estimateItem.formulaName).toBeDefined();

      estimateItem.formulaId = '1';
      expect(estimateItem.formulaName).toBeDefined();

      estimateItem.estimate = estimate;
      estimateItem.id = '0123456789';
      expect(estimateItem.formulaName).toBeUndefined();

      const formula = new Formula();
      formula.id = estimateItem.formulaId;
      formula.name = 'Formula1';

      estimate.formulaRepository = new RepositoryById<Formula>();
      estimate.formulaRepository.load([formula]);

      jest.spyOn(estimate.formulaRepository, 'getById').mockReturnValue(formula as any);
      expect(estimateItem.formulaName).toBeDefined();
      expect(estimateItem.formulaName).toBeDefined();
    });
  });

  describe('general', () => {
    it('Coverage - others', () => {
      // COVERAGE_ONLY
      ['quantity', 'quantityAdjusted', 'total', 'totalAdjusted'].forEach((name) => {
        expect(EstimateItem.isForceQuantityCostFieldName(name)).toBeTruthy();
      });

      estimateItem = new EstimateItem(estimate, 'testid');
      const dummy1 = estimateItem.isAssemblyHeaderOrFooter;
      const dummy2 = estimateItem.isAssemblyFooter;

      estimateItem.childItems = undefined;
      const dummy3 = estimateItem.hasChildItems;

      expect(EstimateItem.getAndSplitWbsItemFieldName('a.b')).toBeFalsy();
      expect(EstimateItem.getAndSplitCostItemFieldName('a.b')).toBeFalsy();

      expect(new EstimateItem('id', 'testid').totalingFields).toBeDefined();

      EstimateItem.viewRowCreate(estimateItem, undefined, undefined);
      EstimateItem.viewRowCreate(new EstimateItemParentHeader('eid', 'id'), undefined, undefined);
      const footer = new EstimateItemParentFooter('eid', 'id');
      EstimateItem.viewRowCreate(footer, undefined, undefined);
      footer.fieldChangeAllowed(undefined, ChangeMethod.CellEdit);

      const wbsType = new WbsType(estimate.id, 'id', 'UniFormat', 'UniFormat');
      const wbsHierarchy = new WbsHierarchy(estimate.id, wbsType.id, wbsType.name, wbsType.code);
      wbsHierarchy.wbsTypes = [wbsType];
      estimate.wbsHierarchies.add(wbsHierarchy);

      estimateItem.getLowestWbsItemsByCodeFieldName('wbsItemsByCode.UniFormat_3#UniFormat.code');
      estimateItem.getLowestWbsAssignmentFromFieldName('wbsItemsByCode.UniFormat_3#UniFormat.code');
    });
  });
});

describe(EstimateItemGroupRow.name, () => {
  let estimate: Estimate;
  let record: EstimateItemGroupRow;
  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  const ftDto = new UnitDto();
  ftDto.code = 'ft';
  ftDto.name = 'Feet';
  ftDto.unitTypeId = '1';

  const ydDto = new UnitDto();
  ydDto.code = 'yd';
  ydDto.name = 'Yards';
  ydDto.unitTypeId = '1';

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes([ftDto, ydDto], [unitTypeDto], 'Number');

  beforeEach(() => {
    estimate = new Estimate('', '');
    estimate.units = repositoryByKeyForUnits;

    EstimateDataSource.buildMockEstimate(estimate);
    record = new EstimateItemGroupRow(estimate, '1');
  });

  describe('component creation', () => {
    it('should create with and without groupType argument', () => {
      const recordWithGroupType = new EstimateItemGroupRow(estimate, '1', ViewRecGroupType.CombinedTotal);
      expect(recordWithGroupType.groupType).toEqual(ViewRecGroupType.CombinedTotal);
      const recordWithOutGroupType = new EstimateItemGroupRow(estimate, '1');
      expect(recordWithOutGroupType.groupType).toBeUndefined();
    });
  });

  describe('totalsComplete', () => {
    it('should complete totals and return correct field values for cost items', () => {
      record.totalsComplete();
      expect(record.getFieldValue('takeoffQuantity')).toEqual(0);
      expect(record.getFieldValue('isTaxable')).toBeUndefined();

      const costType = estimate.costTypes.getAll()[0];
      let ci = record.createCostItem(costType);
      ci.conversion = 0;
      ci.unitCost = 0;
      ci.quantity = 0;

      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

      // else path
      record.takeoffQuantityAdjusted = 1;
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

      record.getFieldValue(`costItemsByCode.none.quantity`);
    });
  });

  describe('takeoffQuantity', () => {
    it('should get and set takeoffUnit and takeoffQuantity correctly for different group types', () => {
      record.groupType = ViewRecGroupType.TailTotal;
      record.takeoffUnit = '15';
      record.takeoffQuantity = 10;
      record.takeoffQuantityMultiplier = 2;
      expect(record.takeoffUnit).toEqual('15');

      record.level = 0;
      record.sorts = [new ViewSortInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String)];
      expect(record.takeoffQuantity).toEqual(10);

      record.groupType = ViewRecGroupType.GrandTotal;
      expect(record.takeoffUnit).toBeFalsy();
      record.estimate.estimateInfo.sections.jobEstimate.jobSize = undefined;
      expect(record.takeoffQuantity).toEqual(10);
    });
  });

  describe('fieldChangeAllowed', () => {
    it('should allow takeoff fields when sortWbsItem is present and keyQuantityType is empty', () => {
      const wbsItem = new WbsItem(record.estimate, '123');

      expect(record.fieldChangeAllowed('level', ChangeMethod.CellEdit)).toBeFalsy();

      record.keyQuantityType = '';
      expect(record.fieldChangeAllowed('takeoffQuantity', ChangeMethod.CellEdit)).toBeFalsy();
      expect(record.fieldChangeAllowed('takeoffQuantityAdjusted', ChangeMethod.CellEdit)).toBeFalsy();
      expect(record.fieldChangeAllowed('takeoffUnit', ChangeMethod.CellEdit)).toBeFalsy();
      expect(record.fieldChangeAllowed('keyQuantityType', ChangeMethod.CellEdit)).toBeFalsy();

      record.getSortWbsItem = () => {
        return wbsItem;
      };

      expect(record.fieldChangeAllowed('takeoffQuantity', ChangeMethod.CellEdit)).toBeTruthy();
      expect(record.fieldChangeAllowed('takeoffQuantityAdjusted', ChangeMethod.CellEdit)).toBeTruthy();
      expect(record.fieldChangeAllowed('takeoffUnit', ChangeMethod.CellEdit)).toBeTruthy();
      expect(record.fieldChangeAllowed('keyQuantityType', ChangeMethod.CellEdit)).toBeTruthy();

      record.keyQuantityType = 'hello';
      expect(record.fieldChangeAllowed('takeoffQuantity', ChangeMethod.CellEdit)).toBeFalsy();
      expect(record.fieldChangeAllowed('takeoffQuantityAdjusted', ChangeMethod.CellEdit)).toBeFalsy();
      expect(record.fieldChangeAllowed('takeoffUnit', ChangeMethod.CellEdit)).toBeTruthy();
      expect(record.fieldChangeAllowed('keyQuantityType', ChangeMethod.CellEdit)).toBeTruthy();
    });
  });

  describe('addSubtractZeroTakeoffQuantity', () => {
    it('should work with normal items', () => {
      const keyQuantityType = new KeyQuantityType();
      keyQuantityType.id = '123';
      keyQuantityType.name = 'hello';

      estimate.keyQuantityTypes.add(keyQuantityType);

      const wbsItem = new WbsItem(record.estimate, '123');
      wbsItem.unit = 'ft';

      const estimateItem = new EstimateItem(record.estimate, 'abc');

      estimateItem.takeoffQuantity = 3;
      estimateItem.takeoffQuantityAdjusted = 3;
      estimateItem.takeoffQuantityMultiplier = 1;
      estimateItem.takeoffUnit = 'ft';

      record.getSortWbsItem = () => {
        return wbsItem;
      };

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, undefined, AddSubtractZero.Zero);
      expect(record.takeoffQuantity).toBe(0);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(0);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(0);

      wbsItem.keyQuantityType = 'hello';
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(0);

      record.groupType = ViewRecGroupType.HeadTotal;
      estimateItem.keyQuantityType = 'hello';
      record.keyQuantityType = 'hello';
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(3);

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, undefined, AddSubtractZero.Zero);
      estimate.keyQuantityTypes.removeById(keyQuantityType.id);
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, record, estimateItem, AddSubtractZero.Add);
      expect(record.takeoffQuantity).toBe(0);
    });

    it('should work with CombinedTotalItems', () => {
      const combinedTotalItem = new EstimateItemGroupRow(estimate, 'abc');
      combinedTotalItem.groupType = ViewRecGroupType.CombinedTotal;

      combinedTotalItem.takeoffQuantity = 0;
      combinedTotalItem.takeoffQuantityAdjusted = 0;
      combinedTotalItem.takeoffQuantityMultiplier = 1;
      combinedTotalItem.takeoffUnit = 'ft';

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, combinedTotalItem, undefined, AddSubtractZero.Zero);
      expect(combinedTotalItem.takeoffQuantity).toBe(0);

      const normalItem = new EstimateItem(estimate, 'abc');
      normalItem.takeoffQuantity = 10;
      normalItem.takeoffQuantityAdjusted = 10;
      normalItem.takeoffQuantityMultiplier = 1;
      normalItem.takeoffUnit = 'ft';

      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, combinedTotalItem, normalItem, AddSubtractZero.Add);
      expect(combinedTotalItem.takeoffQuantity).toBe(10);

      // don't add when the unit is different
      normalItem.takeoffUnit = 'yd';
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, combinedTotalItem, normalItem, AddSubtractZero.Add);
      expect(combinedTotalItem.takeoffQuantity).toBe(10);

      // undefined unit should match ''
      normalItem.takeoffUnit = undefined;
      combinedTotalItem.takeoffUnit = '';
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, combinedTotalItem, normalItem, AddSubtractZero.Add);
      expect(combinedTotalItem.takeoffQuantity).toBe(20);

      // and '' unit should match undefined
      normalItem.takeoffUnit = '';
      combinedTotalItem.takeoffUnit = undefined;
      EstimateItemGroupRow.addSubtractZeroTakeoffQuantity(estimate, combinedTotalItem, normalItem, AddSubtractZero.Add);
      expect(combinedTotalItem.takeoffQuantity).toBe(30);
    });
  });

  describe('hasTakeoffQuantity', () => {
    it('should check isCombinedTotalItem', () => {
      record.groupType = ViewRecGroupType.CombinedTotal;

      expect(record.isCombinedTotalItem).toBe(true);
      expect(record.hasTakeoffQuantity).toBe(true);
    });

    it('should check not isCombinedTotalItem', () => {
      record.groupType = ViewRecGroupType.HeadTotal;

      expect(record.hasTakeoffQuantity).toBe(false);
    });
  });

  describe('factory', () => {
    it('should call factory for CombinedTotalItem', () => {
      let template = new EstimateItem(estimate, '1');
      let costItem = new CostItem(estimate, '1');
      let costType = new CostType(estimate, '3', 'Labor', 'Labor', CostCategory.Labor);

      costItem.costType = costType;
      costItem.conversion = 1;
      costItem.costCategory = CostCategory.Labor;
      costItem.flags = CostItemFlags.showConversionInverted;
      template.description = 'test descr';
      template.takeoffQuantity = 10;
      template.costItemsByCode['Labor'] = costItem;

      let fieldInfos = [new FieldInfo('description', 'Description', DataType.String)];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], '[2x]', 'description');
      let result = EstimateItemGroupRow.factory(
        false,
        estimate,
        template,
        ViewRecGroupType.CombinedTotal,
        combineLikeItemsInfo
      ) as EstimateItemGroupRow;

      expect(result.isCombinedTotalItem).toBe(true);
      expect(result.hasTakeoffQuantity).toBe(true);
    });
  });
});

describe(EstimateItemParentHeader.name, () => {
  let estimate: Estimate;
  let record: EstimateItemParentHeader;

  beforeEach(() => {
    estimate = new Estimate('', '');
    EstimateDataSource.buildMockEstimate(estimate);
    record = new EstimateItemParentHeader(estimate, '1');
  });

  describe('fieldChangeAllowed', () => {
    it('should allow takeoff fields and disallow level field for parent header', () => {
      expect(record.fieldChangeAllowed('level', ChangeMethod.CellEdit)).toBeFalsy();

      ['takeoffUnit', 'takeoffQuantity', 'takeoffQuantityAdjusted'].forEach((name) =>
        expect(record.fieldChangeAllowed(name, ChangeMethod.CellEdit)).toBeTruthy()
      );

      const costType = estimate.costTypes.getAll()[0];
      record.createCostItem(costType);
      record.fieldChangeAllowed(`costItemsByCode.${costType.code}.conversionInverted`, ChangeMethod.CellEdit);
    });
  });

  describe('getFieldValue', () => {
    it('should return correct cost item field values and undefined for isTaxable and unpopulated fields', () => {
      record.totalsComplete();
      expect(record.getFieldValue('isTaxable')).toBeUndefined();

      const costType = estimate.costTypes.getAll()[0];
      let ci = record.createCostItem(costType);
      ci.conversion = 0;
      ci.unitCost = 0;
      ci.quantity = 0;
      ci.rate = 0;
      ci.rateAdjusted = 0;

      expect(record.getFieldValue(`costItemsByCode.${costType.code}.rate`)).toBeUndefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.rateAdjusted`)).toBeUndefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

      // else path
      record.getFieldValue(`costItemsByCode.none.quantity`);

      record.takeoffQuantityAdjusted = 1;
      record.costItemsByCode['Labor'].quantity = 1;
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();

      record.costItemsByCode['Labor'].conversionByUnitIsInverted = true;
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();

      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();
    });
  });
});

describe('CombinedTotalItem', () => {
  let estimate: Estimate;
  let record: EstimateItemGroupRow;
  let costType: CostType;
  let costType2: CostType;

  beforeEach(() => {
    estimate = new Estimate('', '');
    EstimateDataSource.buildMockEstimate(estimate);
    record = new EstimateItemGroupRow(estimate, '1');
    record.groupType = ViewRecGroupType.CombinedTotal;
    record.takeoffQuantity = 10;
    record.takeoffQuantityAdjusted = 10;

    costType = estimate.costTypes.getAll()[0];
    costType2 = estimate.costTypes.getAll()[1];

    let ci = record.createCostItem(costType);
    ci.conversion = 1;
    ci.unitCost = 0;
    ci.quantity = 0;
    ci.rate = 20;
    ci.rateAdjusted = 20;
    let ci2 = record.createCostItem(costType2);
    ci2.conversion = 0;
    ci2.unitCost = 0;
    ci2.quantity = 0;
    ci2.rate = 0;
    ci2.rateAdjusted = 0;
  });

  describe('totalsComplete', () => {
    it('should totalsComplete', () => {
      const viewRowCombineLikeItem = new ViewRow();
      const child1 = new EstimateItem(estimate, 'child1');
      const child2 = new EstimateItem(estimate, 'child2');

      child1.partNumber = '123';
      child2.partNumber = '123';
      child1.code = 'code';
      child2.code = 'code_diff';

      const viewRowChild1 = new ViewRow(child1);
      const viewRowChild2 = new ViewRow(child2);
      const fieldInfos = [new FieldInfo('description', 'Description', DataType.String)];
      const combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, ['partNumber', 'code'], '[2x]', 'description');

      viewRowCombineLikeItem.combinedLikeItems = [viewRowChild1, viewRowChild2];
      expect(record.getCostItemsAsArray().length).toBe(2);

      const ci = record.getCostItemsAsArray()[0];
      ci.total = 1000;
      ci.totalAdjusted = 1000;

      record.totalsComplete(viewRowCombineLikeItem, combineLikeItemsInfo);
      expect(ci.unitCost).toBe(ci.total / record.takeoffQuantityAdjusted);
      expect(ci.unitCostAdjusted).toBe(ci.totalAdjusted / record.takeoffQuantityAdjusted);
      expect(record.totalUnitCost).toBe(ci.total / record.takeoffQuantityAdjusted);
      expect(record.partNumber).toBe('123');
      expect(record.code).toBeFalsy();
      expect(record.childItems.length).toBe(2);
      expect(record.childItems[0].id).toBe(viewRowChild1.dataItem.id);
      expect(record.childItems[1].id).toBe(viewRowChild2.dataItem.id);
    });
  });

  describe('getFieldValue', () => {
    it('should return cost item field values and undefined for isCostItemPopulated when not populated', () => {
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.rate`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.rateAdjusted`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();

      // else path
      record.getFieldValue(`costItemsByCode.none.quantity`);

      record.takeoffQuantityAdjusted = 1;
      record.costItemsByCode['Labor'].quantity = 1;
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionInverted`)).toBeDefined();

      record.costItemsByCode['Labor'].conversionByUnitIsInverted = true;
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversionByUnit`)).toBeDefined();

      expect(record.getFieldValue(`costItemsByCode.${costType.code}.conversion`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.unitCost`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.quantity`)).toBeDefined();
      expect(record.getFieldValue(`costItemsByCode.${costType.code}.isCostItemPopulated`)).toBeUndefined();
    });
  });
});
