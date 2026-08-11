import { FieldPath, Undefined } from '@hcworkspace/ecui/utils-common';
import { CostType } from './cost-type';
import { Estimate } from './estimate';
import { EstimateItem, EstimateItemGroupRow } from './estimate-item';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import {
  CostTypeTemplates,
  AdjustmentMethod,
  CostItemFlags,
  ConversionUnitKey,
  CostCategory,
  CostTypeFlags,
} from '@hcworkspace/ecui/shared/cost-types/model';
import {
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqType,
  MockLabEqCrewDto,
  MockLabEqDbDto,
  MockLabEqRateTableDto,
  MockLabEqRateTableMemberDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { CostItem } from './cost-item';

describe('CostItem', () => {
  let subject: CostItem;
  const costType = CostType.defaultRecord();
  const mock = CostTypeTemplates.getMockCostTypes();
  const costTypeMaterial = new CostType('', '', '', '');
  Object.assign(
    costTypeMaterial,
    mock.find((ct) => ct.costCategory === CostCategory.Material)
  );
  const costTypeLabor = new CostType('', '', '', '');
  Object.assign(
    costTypeLabor,
    mock.find((ct) => ct.costCategory === CostCategory.Labor)
  );
  const costTypeOther = new CostType('', '', '', '');
  Object.assign(
    costTypeOther,
    mock.find((ct) => ct.costCategory === CostCategory.Other)
  );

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

  describe('constructor', () => {
    it('should create with estimateId and generate default object keys when constructed', () => {
      subject = new CostItem('est-id', undefined);
      expect(subject).toBeDefined();
      expect(subject.estimateId).toBe('est-id');
      CostItem.resetDefaults();
      const keys = subject.defaultObjectKeys();
      expect(keys.length).toBeGreaterThan(0);
      expect(keys).toContain(CostItem.nameof('conversion'));
      expect(keys).toContain(CostItem.nameof('rate'));
      expect(keys).toContain(CostItem.nameof('total'));
    });
  });

  describe('defaultRecord', () => {
    it('defaultRecord', () => {
      // COVERAGE_ONLY
      subject = CostItem.defaultRecord();
      expect(subject).toBeDefined();
    });
  });

  describe('toDto', () => {
    it('should not copy over grossTotal and grossUnitCost', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.grossUnitCost = 10;
      subject.grossTotal = 100;
      const dto = subject.toDto();

      const grossTotal: number = dto[CostItem.nameof('grossTotal')];
      const grossUnitCost: number = dto[CostItem.nameof('grossUnitCost')];
      expect(grossTotal).toBeUndefined();
      expect(grossUnitCost).toBeUndefined();
    });

    it('should serialize field values and exclude grossTotal and grossUnitCost when toDto is called', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.conversion = 88;
      const sparseDto = subject.toDto(true);
      expect(sparseDto[CostItem.nameof('conversion')]).toEqual(88);
      expect(sparseDto[CostItem.nameof('grossTotal')]).toBeUndefined();
      expect(sparseDto[CostItem.nameof('grossUnitCost')]).toBeUndefined();

      const dto = subject.toDto();
      expect(dto[CostItem.nameof('conversion')]).toEqual(88);
      expect(dto[CostItem.nameof('grossTotal')]).toBeUndefined();
      expect(dto[CostItem.nameof('grossUnitCost')]).toBeUndefined();
      expect(dto[CostItem.nameof('rate')]).toBeDefined();
    });
  });

  describe('fromDto', () => {
    it('should update field values from dto when sparse is false', () => {
      subject = new CostItem('est-id', 'item-id');
      expect(subject.getDefaultDescriptionOrName()).toBeUndefined();
      expect(subject.uniqueCollisionOnFieldChange('', '')).toBeFalsy();

      const dto = subject.toDto();

      subject.conversion = 88;
      dto[CostItem.nameof('conversion')] = 22;

      subject.fromDto(dto, false);
      expect(subject.conversion).toEqual(22);
    });

    it('should reset field to default when dto value is undefined and sparse is false', () => {
      subject = new CostItem('est-id', 'item-id');

      const dto = subject.toDto();

      subject.conversion = 88;
      dto[CostItem.nameof('conversion')] = undefined;
      dto['costItemFlags'] = CostItemFlags.None;

      subject.fromDto(dto, false);
      expect(subject.conversion).toEqual(0);
    });

    it('should preserve field value when dto value is undefined and sparse is true', () => {
      subject = new CostItem('est-id', 'item-id');

      const dto = subject.toDto();

      subject.conversion = 88;
      dto[CostItem.nameof('conversion')] = undefined;
      subject.fromDto(dto, true);
      expect(subject.conversion).toEqual(88);
    });
  });

  describe('clearCalculationValues', () => {
    it('should reset all calculation fields to zero when called', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.conversion = 5;
      subject.conversionAdjusted = 5;
      subject.rate = 10;
      subject.rateAdjusted = 10;
      subject.quantity = 3;
      subject.quantityAdjusted = 3;
      subject.unitCostAdjusted = 15;
      subject.totalAdjusted = 45;
      subject.grossTotal = 45;
      subject.grossUnitCost = 15;
      subject.clearCalculationValues();
      expect(subject.conversion).toBe(0);
      expect(subject.conversionAdjusted).toBe(0);
      expect(subject.rate).toBe(0);
      expect(subject.rateAdjusted).toBe(0);
      expect(subject.quantity).toBe(0);
      expect(subject.quantityAdjusted).toBe(0);
      expect(subject.unitCostAdjusted).toBe(0);
      expect(subject.totalAdjusted).toBe(0);
      expect(subject.grossTotal).toBe(0);
      expect(subject.grossUnitCost).toBe(0);
    });
  });

  describe('recalcFromTakeoffQuantity', () => {
    it('should recalculate total and unitCost from takeoff quantity when various field values are set', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.unitCost = 2;
      subject.costType = costType;

      subject.recalcFromTakeoffQuantity(1, false);
      expect(subject.total).toBe(2);

      //subject.recalcGroupRowOnFieldNameChange(undefined,'', ChangeMethod.CellEdit);
      subject.recalcFromTakeoffQuantity(2, true);
      expect(subject.unitCost).toBe(1);

      let changes = subject.recalcFromTakeoffQuantity(0, false);
      //expect(changes['unitCost']).toBe(0);

      subject.quantity = 1;
      subject.unitCost = 4;
      const backup = costType.conversionFlags;
      costType.conversionFlags = CostTypeFlags.HasRate;

      changes = subject.recalcFromTakeoffQuantity(2, false);
      expect(changes.toValues['total']).toBe(8);

      costType.conversionFlags = backup;
    });

    it('should calculate and preserve gross totals', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.rate = 2;
      subject.unitCost = 2;
      subject.totalAdjusted = 2;
      subject.grossTotal = 1000;
      subject.costType = costType;

      subject.recalcFromTakeoffQuantity(2, true, false);
      expect(subject.grossTotal).toBe(subject.totalAdjusted);

      subject.rate = 2;
      subject.unitCost = 2;
      subject.totalAdjusted = 2;
      subject.grossTotal = 1000;
      subject.costType = costType;

      subject.recalcFromTakeoffQuantity(2, true, true);
      expect(subject.grossTotal).toBe(1000);
    });
  });

  describe('calculateAdjustedFromBase', () => {
    it('should return correct adjusted value for each adjustment method when calculateAdjustedFromBase is called', () => {
      subject = CostItem.defaultRecord();
      subject.costType = costType;

      let result = CostItem.calculateAdjustedFromBase(20, 5, AdjustmentMethod.Multiply);
      expect(result).toBe(100);

      result = CostItem.calculateAdjustedFromBase(100, 50, AdjustmentMethod.MarkupPercent);
      expect(result).toBe(150);

      result = CostItem.calculateAdjustedFromBase(80, 20, AdjustmentMethod.MarkupAmount);
      expect(result).toBe(100);

      result = CostItem.calculateAdjustedFromBase(100, 10, AdjustmentMethod.DiscountPercent);
      expect(result).toBe(90);

      result = CostItem.calculateAdjustedFromBase(100, 20, AdjustmentMethod.DiscountAmount);
      expect(result).toBe(80);

      result = CostItem.calculateAdjustedFromBase(100, 101, AdjustmentMethod.MarginPercent);
      result = CostItem.calculateAdjustedFromBase(100, 50, AdjustmentMethod.MarginPercent);
      expect(result).toBe(200);
    });
  });

  describe('calculateBaseFromAdjusted', () => {
    it('calculateBaseFromAdjusted', () => {
      // COVERAGE_ONLY
      subject = CostItem.defaultRecord();
      subject.costType = costType;

      // Just use all methods to inc. branches
      // TODO: Better way
      let result = CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.Multiply);
      expect(result).toBe(20);

      result = CostItem.calculateBaseFromAdjusted(150, -1, AdjustmentMethod.MarkupPercent);
      result = CostItem.calculateBaseFromAdjusted(150, 50, AdjustmentMethod.MarkupPercent);
      expect(result).toBe(100);

      result = CostItem.calculateBaseFromAdjusted(100, 20, AdjustmentMethod.MarkupAmount);
      expect(result).toBe(80);

      result = CostItem.calculateBaseFromAdjusted(100, -1, AdjustmentMethod.DiscountPercent);
      result = CostItem.calculateBaseFromAdjusted(100, 50, AdjustmentMethod.DiscountPercent);
      expect(result).toBe(200);

      result = CostItem.calculateBaseFromAdjusted(100, 20, AdjustmentMethod.DiscountAmount);
      expect(result).toBe(120);

      result = CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.MarginPercent);
      expect(result).toBe(95);
    });
  });

  describe('recalcCostItemValueChange', () => {
    const verboseLogging = false;
    let ei: EstimateItem;

    function logToConsole(message: string): void {
      if (verboseLogging) {
        console.log(message);
      }
    }

    beforeEach(() => {
      ei = new EstimateItem('est-id', 'item-id');
      subject = new CostItem('est-id', 'item-id');
      subject.rate = 0;
      subject.rateAdjusted = 0;
      subject.costAdjustmentMethod = AdjustmentMethod.MarkupAmount;
      subject.costAdjustment = 0;
    });

    it('should update rateAdjusted on costAdjustment change when costType is Labor', () => {
      subject.costType = costTypeLabor;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 4;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(4);
    });

    it('should update rateAdjusted on costAdjustment change when costType is Material', () => {
      subject.costType = costTypeMaterial;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 4;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(4);
    });

    it('should not update rateAdjusted on costAdjustment change when costItem does not have rate or price', () => {
      subject.costType = costTypeOther;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 4;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(0);
    });

    it('should update rateAdjusted on costAdjustmentMethod change when costType is Labor', () => {
      subject.costType = costTypeLabor;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 2;
      subject.costAdjustmentMethod = AdjustmentMethod.DiscountAmount;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(-2);
    });

    it('should update rateAdjusted on costAdjustmentMethod change when costType is Material', () => {
      subject.costType = costTypeMaterial;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 2;
      subject.costAdjustmentMethod = AdjustmentMethod.DiscountAmount;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(-2);
    });

    it('should not update rateAdjusted on costAdjustmentMethod change when costItem does not have rate or price', () => {
      subject.costType = costTypeOther;
      ei.costItemsByCode[subject.costType.code] = subject;
      subject.costAdjustment = 2;
      subject.costAdjustmentMethod = AdjustmentMethod.DiscountAmount;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), ChangeMethod.CellEdit);
      expect(subject.rateAdjusted).toBe(0);
    });
    // It has MANY switch cases
    it('recalcCostItemValueChange', () => {
      // COVERAGE_ONLY
      subject = new CostItem('est-id', 'item-id');
      subject.costType = costType;

      const ei = new EstimateItem('est-id', 'item-id');

      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('rate'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('rateAdjusted'), 'test')).toBeTruthy();
      subject.rate = 1;
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionInverted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionByUnit'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversion'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionAdjustedInverted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionAdjustedByUnit'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionAdjusted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionUnit'), 'test')).toBeTruthy();
      // TODO: Fix it
      //expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjustmentMethod'), 'test')).toBeTruthy();

      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.costAdjustment = AdjustmentMethod.MarginPercent;

      subject.costAdjustment = 101;
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), 'test')).toBeUndefined();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), 'test')).toBeTruthy();

      ei.takeoffQuantityAdjusted = 1;
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantity'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjusted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjustment'), ' test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjustmentMethod'), 'test')).toBeTruthy();
      subject.rate = 1;
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('total'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('totalAdjusted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCost'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCostAdjusted'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('code'), 'test')).toBeTruthy();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('estimate'), 'test')).toBeTruthy();

      ei.takeoffQuantityAdjusted = 0;
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantity'), 'test')).toBeUndefined();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjusted'), 'test')).toBeUndefined();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('total'), 'test')).toBeUndefined();
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('totalAdjusted'), 'test')).toBeUndefined();

      // Just for coverage
      subject.costAdjustment = 99;
      subject.costAdjustmentMethod = AdjustmentMethod.None;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), 'test');
    });

    it('recalcCostItemValueChange extra', () => {
      // COVERAGE_ONLY
      subject = new CostItem('est-id', 'item-id');
      subject.costType = costType;

      let ei = new EstimateItem('est-id', 'item-id');
      expect(ei).toBeDefined();

      // Just for coverage
      ei.takeoffQuantityAdjusted = 1;
      subject.rate = 1;
      subject.total = 1;

      subject.recalcCostItemValueChange(ei, CostItem.nameof('total'), 'test');
      subject.recalcCostItemValueChange(ei, CostItem.nameof('totalAdjusted'), 'test');

      subject.unitCost = 1;
      subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCost'), 'test');
      subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCostAdjusted'), 'test');

      const estimate = new Estimate('est-id', '');
      estimate.units = repositoryByKeyForUnits;

      subject = new CostItem(estimate, 'item-id');
      subject.costType = costType;
      subject.unit = 'yd';
      subject.rate = 2;

      ei = new EstimateItem(estimate, 'item-id');
      expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('unit'), 'test', 'ft')).toBeTruthy();
    });

    function clearEstItemValues(estItem: EstimateItem) {
      estItem.takeoffQuantity = 0;
      estItem.takeoffQuantityAdjusted = 0;
      estItem.takeoffQuantityMultiplier = 1;
      estItem.totalUnitCost = 0;
      estItem.total = 0;
    }

    function clearCostItemValues(costItem: CostItem) {
      costItem.costAdjustment = 0;
      costItem.conversion = 0;
      costItem.conversionAdjusted = 0;
      costItem.rate = 0;
      costItem.rateAdjusted = 0;
      costItem.quantity = 0;
      costItem.quantityAdjusted = 0;
      costItem.quantityAdjustment = 0;
      costItem.total = 0;
      costItem.totalAdjusted = 0;
      costItem.unitCost = 0;
      costItem.unitCostAdjusted = 0;
      costItem.flags = 0;
    }

    function setEstItemValues(ei: EstimateItem, fvs: object[]) {
      for (let ix = 0; ix < fvs.length; ix += 1) {
        const fv = fvs[ix];
        Object.keys(fv).forEach((fieldName) => {
          const value: number = fv[fieldName];
          const oldValue = ei.getFieldValue(fieldName);
          if (value == undefined) {
            logToConsole("setEstItemValues value '" + fieldName + "' is undefined");
          }
          if (oldValue == undefined) {
            logToConsole("setEstItemValues oldValue '" + fieldName + "' is undefined");
          }

          ei.setFieldValue(fieldName, value);
          ei.recalcOnFieldChange(fieldName, oldValue, value);
        });
      }
    }

    function checkCostItemFieldNames(consoleTag, fvs: object[]) {
      const keys = CostItem.defaultObjectKeys();
      const invalid = [];
      for (let ix = 0; ix < fvs.length; ix++) {
        const fv = fvs[ix];
        Object.keys(fv).forEach((fieldName) => {
          if (keys.indexOf(fieldName) < 0) {
            invalid.push(fieldName);
          }
        });
      }

      if (invalid.length) {
        logToConsole('!!!!!!!InvalidKeys to checkCostItemValues:  ' + consoleTag + ' ' + JSON.stringify(invalid));
      }
    }

    function setCostItemValues(ei: EstimateItem, costItem: CostItem, fvs: object[]) {
      ei.costItemsByCode[costItem.costType.code] = costItem;

      checkCostItemFieldNames('', fvs);

      for (let ix = 0; ix < fvs.length; ix++) {
        const fv = fvs[ix];
        Object.keys(fv).forEach((fieldName) => {
          const fieldNameEi = FieldPath.makeObjectPath('costItemsByCode', costItem.costType.code, fieldName);
          const value: number = fv[fieldName];
          const oldValue = costItem.getFieldValue(fieldName);
          if (value == undefined) {
            logToConsole("setCostItemValues value '" + fieldName + "' is undefined");
          }
          if (oldValue == undefined) {
            logToConsole("setCostItemValues oldValue '" + fieldName + "' is undefined");
          }

          costItem.setFieldValue(fieldName, value);
          ei.recalcOnFieldChange(fieldNameEi, oldValue, value);
          //costItem.recalcCostItemValueChange(ei, fieldName, ChangeMethod.Edit, oldValue);
        });
      }
    }

    function checkCostItemValues(consoleTag: string, ei: EstimateItem, costItem: CostItem, fvs: object[]) {
      checkCostItemFieldNames(consoleTag, fvs);
      logToConsole('checkCostItemValues ' + consoleTag + JSON.stringify(fvs));
      for (let ix = 0; ix < fvs.length; ix++) {
        const fv = fvs[ix];
        Object.keys(fv).forEach((fieldName) => {
          const value: number = fv[fieldName];
          const expectedValue = costItem.getFieldValue(fieldName);
          if (value == undefined) {
            logToConsole(
              '--------' +
                (consoleTag ? consoleTag + ': ' : '') +
                "checkCostItemValues value '" +
                fieldName +
                "' is undefined"
            );
          }
          if (expectedValue == undefined) {
            logToConsole(
              '--------' +
                (consoleTag ? consoleTag + ': ' : '') +
                "checkCostItemValues oldValue '" +
                fieldName +
                "' is undefined"
            );
          }

          if (!CostItem.isNearlyEqual(expectedValue, value)) {
            logToConsole(
              '--------' +
                (consoleTag ? consoleTag + ': ' : '') +
                "Expected '" +
                fieldName +
                "' to be " +
                (value ?? 'undefined') +
                " but was '" +
                (expectedValue ?? 'undefined') +
                "'"
            );
          }
          expect(value).toBeCloseTo(expectedValue, 6);
        });
      }
    }

    it('should correctly recalculate all material cost item fields when field values change', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.costType = costTypeMaterial;

      const ei = new EstimateItem('est-id', 'item-id');
      ei.costItemsByCode[subject.costType.code] = subject;

      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 10 }]);

      subject.initializeFromCostType(false, ei.takeoffQuantityAdjusted);

      // conversion of 0 on material with no adjustment goes to conversionAdjusted of 0 (not 1)
      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ conversion: 0 }, { rate: 10 }]);
      checkCostItemValues('cCr0qa', ei, subject, [
        { conversion: 0 },
        { rate: 10 },
        { unitCost: 10 },
        { conversionAdjusted: 0 },
      ]);

      // conversion of 0 on material with 10% quantityAdjustment goes to conversionAdjusted of 1.1
      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ conversion: 0 }, { quantityAdjustment: 10 }, { rate: 10 }]);
      checkCostItemValues('cCr10qa', ei, subject, [
        { conversion: 0 },
        { quantityAdjustment: 10 },
        { rate: 10 },
        { unitCost: 11 },
        { conversionAdjusted: 1.1 },
      ]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ conversion: 3 }, { quantityAdjustment: 10 }, { rate: 10 }]);
      checkCostItemValues('cqAr', ei, subject, [
        { conversion: 3 },
        { quantityAdjustment: 10 },
        { rate: 10 },
        { unitCost: 33 },
        { conversionAdjusted: 3.3 },
      ]);

      //3. Does some strange thing on entering a non zero value into Material Price/Price - Adjusted -
      // rest of the material costs should be zero/blank except for Waste and Cost Adjustment before executing this scenario
      //DVR: I think I found the problem: we were letting the following situation happen: non-zero material waste (say 10) and zero conversion should always give you an adjusted conversion ("Conversion with Waste") of 1.1, not 0.

      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 10 }]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ costAdjustment: 2 }, { quantityAdjustment: 10 }, { rate: 10 }]);
      checkCostItemValues('cAqr', ei, subject, [
        { costAdjustment: 2 },
        { conversionAdjusted: 1.1 },
        { quantityAdjustment: 10 },
        { rate: 10 },
        { unitCost: 11 },
        { unitCostAdjusted: 22 },
        { quantity: 10 },
        { quantityAdjusted: 11 },
      ]);

      //Add a non material item, do not define the takeoff qty,
      //enter a non zero material total (takeoff qty is forced to 1, qty with waste remains to be blank when the
      // conversion with waste is recalculated as 1, and unit price cannot be non zero when conversion with waste is 1 and price is zero)

      // clearEstItemValues(ei);
      // clearCostItemValues(subject);
      // setCostItemValues(ei, subject, [
      //   {total:100}]);
      // checkCostItemValues(ei, subject, [
      //   {quantity:1},
      //   {quantityAdjusted:1},

      // ]);

      //Material Price - Adjusted remains unchanged when I changed the Material Total/Total - Adjusted(Whenever there is a change in unit price, Price alone is recalculated and not the Price adjusted)
      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 10 }]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ costAdjustment: 2 }, { rate: 10 }]);
      checkCostItemValues('cr', ei, subject, [{ rateAdjusted: 20 }, { total: 100 }, { totalAdjusted: 200 }]);
      setCostItemValues(ei, subject, [{ total: 50 }]);
      checkCostItemValues('cr2', ei, subject, [{ totalAdjusted: 100 }, { rate: 5 }, { rateAdjusted: 10 }]);

      // Zero out Qty with waste - DVR: this does the trick of setting waste to -100, and I think now every thing recalcs appropriately
      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 10 }]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ quantityAdjustment: 10 }, { rate: 10 }]);
      checkCostItemValues('0q', ei, subject, [
        { conversionAdjusted: 1.1 },
        { quantity: 10 },
        { quantityAdjusted: 11 },
        { rateAdjusted: 10 },
        { total: 110 },
        { totalAdjusted: 110 },
      ]);
      setCostItemValues(ei, subject, [{ quantityAdjusted: 0 }]);
      checkCostItemValues('0q2', ei, subject, [
        { quantity: 10 },
        { quantityAdjustment: -100 },
        { rateAdjusted: 10 },
        { unitCost: 0 },
        { total: 0 },
      ]);

      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 2 }]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ costAdjustment: 2 }, { quantityAdjustment: 10 }, { rate: 4 }, { total: 0 }]);
      checkCostItemValues('cleartot', ei, subject, [
        { rate: 0 },
        { conversion: 0 },
        { conversionAdjusted: 1.1 },
        { quantityAdjustment: 10 },
        { rateAdjusted: 0 },
        { totalAdjusted: 0 },
        { unitCost: 0 },
        { unitCostAdjusted: 0 },
      ]);

      // if the material costItem has zero conversion and zero price and zero waste , changes to UnitCost or total should leave them zero
      clearEstItemValues(ei);
      setEstItemValues(ei, [{ takeoffQuantity: 3 }]);

      clearCostItemValues(subject);
      setCostItemValues(ei, subject, [{ costAdjustment: 2 }, { unitCost: 100 }]);
      checkCostItemValues('rightside1', ei, subject, [
        { rate: 0 },
        { rateAdjusted: 0 },
        { conversion: 0 },
        { conversionAdjusted: 0 },
        { quantityAdjustment: 0 },
        { total: 300 },
        { totalAdjusted: 600 },
        { unitCostAdjusted: 200 },
      ]);
      setCostItemValues(ei, subject, [{ unitCost: 90 }]);
      checkCostItemValues('rightside2', ei, subject, [
        { rate: 0 },
        { rateAdjusted: 0 },
        { conversion: 0 },
        { conversionAdjusted: 0 },
        { quantityAdjustment: 0 },
      ]);
      setCostItemValues(ei, subject, [{ unitCostAdjusted: 10 }]);
      checkCostItemValues('rightside3', ei, subject, [
        { rate: 0 },
        { rateAdjusted: 0 },
        { conversion: 0 },
        { conversionAdjusted: 0 },
        { quantityAdjustment: 0 },
      ]);
      setCostItemValues(ei, subject, [{ total: 10 }]);
      checkCostItemValues('rightside4', ei, subject, [
        { rate: 0 },
        { rateAdjusted: 0 },
        { conversion: 0 },
        { conversionAdjusted: 0 },
        { quantityAdjustment: 0 },
      ]);
      setCostItemValues(ei, subject, [{ totalAdjusted: 10 }]);
      checkCostItemValues('rightside5', ei, subject, [
        { rate: 0 },
        { rateAdjusted: 0 },
        { conversion: 0 },
        { conversionAdjusted: 0 },
        { quantityAdjustment: 0 },
      ]);

      // if the material costItem has zero conversion and zero price and zero waste , changes to UnitCost or total should leave them zero
      //  clearEstItemValues(ei);
      //  clearCostItemValues(subject);

      //  setCostItemValues(ei, subject, [
      //    {total:5.5},
      //    {costAdjustment:2},
      //    {quantityAdjustment:10},
      //  ]);
      //  checkCostItemValues("mat price to 5", ei, subject, [
      //    {rate:5},
      //  ]);
    });
  });

  describe('calculationIsInconsistentOn', () => {
    it('should return field name of first inconsistent field when cost item values do not match expected calculations', () => {
      subject = new CostItem('est-id', 'item-id');
      subject.costType = costType;

      const takeoffQuantityAdjusted = 1;
      subject.conversion = 1;
      subject.conversionAdjusted = 2;

      let res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('conversionAdjusted'));

      subject.conversionAdjusted = subject.conversion;
      subject.quantity = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('quantity'));

      subject.quantity = subject.conversion;
      subject.quantityAdjusted = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('quantityAdjusted'));

      subject.quantityAdjusted = subject.conversionAdjusted;
      subject.unitCost = 1;
      subject.unitCostAdjusted = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('unitCostAdjusted'));

      subject.total = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('unitCostAdjusted'));

      subject.unitCostAdjusted = 1;
      subject.totalAdjusted = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('unitCostAdjusted'));

      subject.rate = 1;
      subject.unitCost = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('unitCost'));

      subject.unitCost = 1;
      subject.unitCostAdjusted = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('unitCostAdjusted'));

      subject.unitCostAdjusted = 1;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('total'));

      subject.total = 1;
      subject.unitCostAdjusted = 1;
      subject.totalAdjusted = 2;
      res = CostItem.calculationIsInconsistentOn(subject, undefined, takeoffQuantityAdjusted, false);
      expect(res).toBe(CostItem.nameof('totalAdjusted'));
    });
  });

  describe('calculationIsConsistent', () => {
    it('should return truthy when cost item has a non-zero calculation value', () => {
      subject = new CostItem('est-id', 'item-id');
      let isCostItemEmpty = subject.isCostItemEmpty;
      subject.costType = costType;

      let result = subject.calculationIsConsistent(10);
      // TODO: Fix it
      //expect(result).toBeFalsy();

      Undefined.toOne(2);
      subject.unitCost = 2;
      subject.conversionAdjusted = 3;

      result = subject.calculationIsConsistent(10);
      // TODO: Fix it
      //expect(result).toBeTruthy();

      Undefined.toOne(undefined);
      subject.conversionAdjusted = undefined;
      subject.quantity = 5;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.quantity = undefined;
      subject.quantityAdjusted = 5;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.quantityAdjusted = undefined;
      subject.rate = 5;
      subject.costType = new CostType('1', '1', 'costType', '101', CostCategory.Labor);
      const isCostItemPopulated = subject.isCostItemPopulated;
      subject.initializeFromCostType(false, undefined);
      result = subject.calculationIsConsistent(10);
      // TODO: expect

      subject.initializeFromCostType(false, 5);
      result = subject.calculationIsConsistent(10);
      // TODO: Fix it
      //expect(result).toBeFalsy();

      subject.unitCost = 5;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.unitCost = undefined;
      subject.unitCostAdjusted = 1;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.unitCostAdjusted = undefined;
      subject.total = 15;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.total = undefined;
      subject.totalAdjusted = 20;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.rate = undefined;
      subject.costAdjustment = 2;
      subject.toSparse();
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.totalAdjusted = undefined;
      subject.unitCostAdjusted = 12;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.unitCostAdjusted = undefined;
      subject.total = 12;
      result = subject.calculationIsConsistent(10);
      expect(result).toBeTruthy();

      subject.costAdjustment = undefined;
      subject.unit = '5';
      isCostItemEmpty = subject.isCostItemEmpty;
      subject.unitCost = 15;
      isCostItemEmpty = subject.isCostItemEmpty;

      expect(isCostItemEmpty).toBeFalsy();
    });
  });

  describe('fieldChangeAllowed', () => {
    const costTypeLabor = new CostType('', '', '', '');
    Object.assign(
      costTypeLabor,
      mock.find((ct) => ct.costCategory === CostCategory.Labor)
    );
    const costTypeMaterial = new CostType('', '', '', '');
    Object.assign(
      costTypeMaterial,
      mock.find((ct) => ct.costCategory === CostCategory.Material)
    );
    const costTypeOther = new CostType('', '', '', '');
    Object.assign(
      costTypeOther,
      mock.find((ct) => ct.costCategory === CostCategory.Other)
    );
    const costTypeSubcontractor = new CostType('', '', '', '');
    Object.assign(
      costTypeSubcontractor,
      mock.find((ct) => ct.costCategory === CostCategory.Subcontractor)
    );

    beforeEach(() => {
      subject = new CostItem('est-id', 'costitem-id');
    });

    it('should allow or deny field changes correctly when costType is Labor', () => {
      subject.costType = costTypeLabor;
      subject.costCategory = costTypeLabor.costCategory;

      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;

      expect(subject.fieldChangeAllowed('grossTotal', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('grossUnitCost', ChangeMethod.CellEdit)).toBeFalsy();

      subject.conversion = 0;
      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('conversion', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionByUnit', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.conversion = 1;
      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeTruthy();

      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeTruthy();
      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeTruthy();

      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = 100;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjusted', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('quantity', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('total', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('totalAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      subject.quantityAdjustment = 100;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();
    });

    it('should allow or deny field changes correctly when costType is Material', () => {
      subject.costType = costTypeMaterial;
      subject.costCategory = costTypeMaterial.costCategory;

      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;

      expect(subject.fieldChangeAllowed('grossTotal', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('grossUnitCost', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('conversion', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionByUnit', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeTruthy();
      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeTruthy();

      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = 100;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjusted', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('quantity', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('total', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('totalAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      subject.quantityAdjustment = 100;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();
    });

    it('should allow or deny field changes correctly when costType is Subcontractor', () => {
      subject.costType = costTypeSubcontractor;
      subject.costCategory = costTypeSubcontractor.costCategory;

      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;

      expect(subject.fieldChangeAllowed('grossTotal', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('grossUnitCost', ChangeMethod.CellEdit)).toBeFalsy();

      subject.conversion = 0;
      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('conversion', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionByUnit', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('conversionAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.conversion = 1;
      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeTruthy();

      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeTruthy();
      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeTruthy();

      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = 100;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjusted', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('quantity', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('total', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('totalAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      subject.quantityAdjustment = 100;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();
    });

    it('should allow or deny field changes correctly when costType is Other', () => {
      subject.costType = costTypeOther;
      subject.costCategory = costTypeOther.costCategory;

      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;

      expect(subject.fieldChangeAllowed('grossTotal', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('grossUnitCost', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('conversionUnit', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('conversion', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('conversionByUnit', ChangeMethod.CellEdit)).toBeFalsy();
      expect(subject.fieldChangeAllowed('conversionAdjusted', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeTruthy();
      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeTruthy();

      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = 100;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      expect(subject.fieldChangeAllowed('quantityAdjusted', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('quantity', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('total', ChangeMethod.CellEdit)).toBeTruthy();
      expect(subject.fieldChangeAllowed('totalAdjusted', ChangeMethod.CellEdit)).toBeTruthy();

      subject.costAdjustment = 100;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('costAdjustment', ChangeMethod.CellEdit)).toBeFalsy();

      subject.quantityAdjustment = 100;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      expect(subject.fieldChangeAllowed('quantityAdjustment', ChangeMethod.CellEdit)).toBeFalsy();
    });

    it('should directly test static method without a costItem', () => {
      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;

      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'costAdjustment', ChangeMethod.CellEdit)).toBe(true);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'quantityAdjustment', ChangeMethod.CellEdit)).toBe(
        true
      );

      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'costAdjustment', ChangeMethod.CellEdit)).toBe(
        true
      );
      expect(
        CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'quantityAdjustment', ChangeMethod.CellEdit)
      ).toBe(true);

      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'conversionUnit', ChangeMethod.CellEdit)).toBe(
        false
      );
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'conversion', ChangeMethod.CellEdit)).toBe(true);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'conversionAdjusted', ChangeMethod.CellEdit)).toBe(
        true
      );
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'conversionByUnit', ChangeMethod.CellEdit)).toBe(
        true
      );
      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'conversionUnit', ChangeMethod.CellEdit)).toBe(
        false
      );
      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'conversion', ChangeMethod.CellEdit)).toBe(true);
      expect(
        CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'conversionAdjusted', ChangeMethod.CellEdit)
      ).toBe(true);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'conversionByUnit', ChangeMethod.CellEdit)).toBe(
        true
      );
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'grossTotal', ChangeMethod.CellEdit)).toBe(false);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeLabor, 'grossUnitCost', ChangeMethod.CellEdit)).toBe(false);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'grossTotal', ChangeMethod.CellEdit)).toBe(false);
      expect(CostItem.fieldChangeAllowed(undefined, costTypeMaterial, 'grossUnitCost', ChangeMethod.CellEdit)).toBe(
        false
      );
    });

    it('should directly test static method with a costItem', () => {
      subject.costType = costTypeLabor;
      subject.costCategory = costTypeLabor.costCategory;

      let estimateItem = new EstimateItem('est-id', 'estitem-id');
      subject.estimateItem = estimateItem;
      subject.costAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.costAdjustment = 101;
      subject.quantityAdjustmentMethod = AdjustmentMethod.MarginPercent;
      subject.quantityAdjustment = 101;
      expect(CostItem.fieldChangeAllowed(subject, costTypeLabor, 'costAdjustment', ChangeMethod.CellEdit)).toBe(false);
      expect(CostItem.fieldChangeAllowed(subject, costTypeLabor, 'quantityAdjustment', ChangeMethod.CellEdit)).toBe(
        false
      );
    });
  });

  describe('recalcFromParentOnFieldChange', () => {
    it('Recalculate From Parent On Field Change', () => {
      // COVERAGE_ONLY
      const estimate = new Estimate('est-id');
      CostItem.initializeCalculationValues(new CostItem(estimate, 'id'), 0, undefined);
      subject = new CostItem(estimate, 'item-id');
      subject.costType = costType;

      const ei = new EstimateItem(estimate, 'item-id');
      subject.estimateItem = ei;

      subject.recalcFromParentOnFieldChange(ei, 'code', ChangeMethod.CellEdit, true);
      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });

  describe('initializeCalculationValues', () => {
    it('should compute totalAdjusted from rate and takeoff quantity when initializeCalculationValues is called', () => {
      const costItem = new CostItem('est-id', 'id');
      costItem.rate = 15;
      costItem.costCategory = 'material';

      CostItem.initializeCalculationValues(costItem, CostTypeFlags.ConversionZeroIsOne, 5);
      expect(costItem.totalAdjusted).toEqual(75);
      expect(costItem.rateAdjusted).toEqual(15);
      expect(costItem.unitCost).toEqual(15);
      expect(costItem.unitCostAdjusted).toEqual(15);
      expect(costItem.quantityAdjusted).toEqual(5);
      expect(costItem.grossTotal).toEqual(75);
      expect(costItem.grossUnitCost).toEqual(15);
    });
  });

  describe('calculateBaseQuantityFromAdjusted', () => {
    it('should return the same quantity value when no adjustment method is applied', () => {
      //const templateFieldInfo = new TemplateFieldInfo(new FieldInfo('','',DataType.Boolean),'1','',true);
      subject = new CostItem('est-id', 'item-id');
      subject.costType = costType;

      const result = subject.calculateBaseQuantityFromAdjusted(15);
      expect(result).toEqual(15);
    });
  });

  describe('general', () => {
    it('Coverage conversionXxxInverted', () => {
      // COVERAGE_ONLY
      subject = new CostItem('est-id', 'id');
      expect(subject.conversion).toBeUndefined();
      expect(subject.conversionInverted).toBe(0);

      subject.conversion = 0;
      expect(subject.conversionInverted).toBe(0);
      subject.conversion = 2;
      expect(subject.conversionInverted).toBe(0.5);
      subject.conversionInverted = 2;
      expect(subject.conversion).toBe(0.5);
      subject.conversionInverted = 0;
      expect(subject.conversion).toBe(0);

      expect(subject.conversionAdjusted).toBeUndefined();
      expect(subject.conversionAdjustedInverted).toBe(0);

      subject.conversionAdjusted = 0;
      expect(subject.conversionAdjustedInverted).toBe(0);
      subject.conversionAdjusted = 2;
      expect(subject.conversionAdjustedInverted).toBe(0.5);
      subject.conversionAdjustedInverted = 2;
      expect(subject.conversionAdjusted).toBe(0.5);
      subject.conversionAdjustedInverted = 0;
      expect(subject.conversionAdjusted).toBe(0);
    });

    it('Coverage conversionXxxUnit', () => {
      // COVERAGE_ONLY
      subject = new CostItem('est-id', 'id');
      subject.unitCost = 1;
      expect(subject.flags).toBeUndefined();

      subject.conversionByUnitIsInverted = false;
      expect(subject.conversionByUnitIsInverted).toBeFalsy();
      subject.conversionUnit = ConversionUnitKey.TimePerQty;
      expect(subject.conversionUnit).toBe(ConversionUnitKey.TimePerQty);

      subject.conversionByUnit = 1;
      expect(subject.conversionByUnit).toBe(subject.conversion);
      subject.conversionAdjustedByUnit = 1;
      expect(subject.conversionAdjustedByUnit).toBe(subject.conversionAdjusted);

      subject.conversionByUnitIsInverted = true;
      expect(subject.conversionByUnitIsInverted).toBeTruthy();
      subject.conversionUnit = ConversionUnitKey.QtyPerTime;
      expect(subject.conversionUnit).toBe(ConversionUnitKey.QtyPerTime);

      subject.conversionByUnit = 1;
      expect(subject.conversionByUnit).toBe(subject.conversionInverted);
      subject.conversionAdjustedByUnit = 1;
      expect(subject.conversionAdjustedByUnit).toBe(subject.conversionAdjustedInverted);

      expect(subject.conversionUnitText(ConversionUnitKey.TimePerQty, undefined, 'hour', 'unit')).toBeDefined();
    });

    it('Coverage labEq', () => {
      // COVERAGE_ONLY
      let estimate = new Estimate('est-id');
      let costType = new CostType(estimate, '1', 'labor', 'labor', CostCategory.Labor);
      costType.costCategory = CostCategory.Labor;

      subject = new CostItem(estimate, 'id');
      subject.costType = costType;
      subject.costCategory = costType.costCategory;

      let name = subject.rateTableDatabaseName;
      expect(name).toBe('');
      name = subject.nameFromCode;
      expect(name).toBe('');

      let result = subject.recalcOnLabEqChange('hello', '');
      expect(result).toBe(false);

      subject.labEqRecalculateRate([], [], [], []);

      const labEqCrews: LabEqCrewDto[] = MockLabEqCrewDto.getMockCrews();
      const labEqDatabases: LabEqDbDto[] = MockLabEqDbDto.getMockDbs();
      const labEqRateTables: LabEqRateTableDto[] = MockLabEqRateTableDto.getMockRateTables();
      const labEqRateTableMembers: LabEqRateTableMemberDto[] = MockLabEqRateTableMemberDto.getMockRateTableMembers();

      const laborDatabases = labEqDatabases.filter((db) => db.type == LabEqType.Labor);
      const laborRateTables = labEqRateTables.filter((rt) => laborDatabases.find((db) => db.id === rt.databaseId));
      const equipmentDatabases = labEqDatabases.filter((db) => db.type == LabEqType.Equipment);
      const equipmentRateTables = labEqRateTables.filter((rt) =>
        equipmentDatabases.find((db) => db.id === rt.databaseId)
      );

      subject.recalcOnLabEqChangeFromLabEqData(
        'code',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );

      estimate.labEqCrews.load(labEqCrews);
      estimate.labEqDatabases.load(labEqDatabases);
      estimate.labEqLaborRateTables.load(laborRateTables);
      estimate.labEqEquipmentRateTables.load(equipmentRateTables);
      estimate.labEqRateTableMembers.load(labEqRateTableMembers);

      let done: boolean;

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'code',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'rateTableDatabaseName',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'rateTableName',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      subject.rateTableDatabaseId = 'db1';
      subject.rateTableName = 'Seattle';
      subject.rateTableColumnName = 'Base Rates';
      subject.code = 'CARP';

      name = subject.rateTableDatabaseName;
      expect(name).toBeTruthy();
      name = subject.nameFromCode;
      expect(name).toBeTruthy();

      subject.rateTableDatabaseName = laborDatabases.find((db) => db.id == 'db2').name;
      expect(subject.rateTableDatabaseId).toBe('db2');

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'code',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'rateTableDatabaseName',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      subject.rate = 88;
      done = subject.recalcOnLabEqChangeFromLabEqData(
        'rateTableName',
        estimate.labEqDatabases,
        estimate.labEqCrews,
        estimate.labEqLaborRateTables,
        estimate.labEqRateTableMembers
      );
      //expect(subject.rate).toBe(100);
      expect(done).toBeFalsy();

      costType.costCategory = CostCategory.Equipment;
      subject.rateTableDatabaseName = undefined;
      expect(subject.rateTableDatabaseId).toBeFalsy();
    });

    it('calculateAdjustment', () => {
      expect(CostItem.defaultCostCategoryFlags(CostCategory.Material)).toBe(
        CostTypeFlags.HasUnit |
          CostTypeFlags.ConversionZeroIsOne |
          CostTypeFlags.ConversionDoNotRecalc |
          CostTypeFlags.QuantityIsNotTotalizable
      );
      expect(CostItem.defaultCostCategoryFlags(CostCategory.Labor)).toBe(CostTypeFlags.HasRate);
      expect(CostItem.defaultCostCategoryFlags(CostCategory.Equipment)).toBe(CostTypeFlags.HasRate);
      expect(CostItem.defaultCostCategoryFlags(CostCategory.Subcontractor)).toBe(0);

      let calc = CostItem.calculateAdjustment(200, 100, AdjustmentMethod.Multiply);
      expect(calc).toBe(2);

      calc = CostItem.calculateAdjustment(3, 0, AdjustmentMethod.Multiply);
      expect(calc).toBe(3);

      calc = CostItem.calculateAdjustment(110, 100, AdjustmentMethod.MarkupPercent);
      calc = Math.round(calc * 10000) / 10000;
      expect(calc).toBe(10);

      calc = CostItem.calculateAdjustment(110, 0, AdjustmentMethod.MarkupPercent);
      expect(calc).toBe(0);

      calc = CostItem.calculateAdjustment(130, 100, AdjustmentMethod.MarkupAmount);
      expect(calc).toBe(30);

      calc = CostItem.calculateAdjustment(60, 100, AdjustmentMethod.DiscountPercent);
      expect(calc).toBe(40);

      calc = CostItem.calculateAdjustment(60, 0, AdjustmentMethod.DiscountPercent);
      expect(calc).toBe(0);

      calc = CostItem.calculateAdjustment(10, 100, AdjustmentMethod.DiscountAmount);
      expect(calc).toBe(90);

      calc = CostItem.calculateAdjustment(125, 100, AdjustmentMethod.MarginPercent);
      calc = Math.round(calc * 10000) / 10000;
      expect(calc).toBe(20);

      calc = CostItem.calculateAdjustment(0, 0, AdjustmentMethod.MarginPercent);
      expect(calc).toBe(0);

      calc = CostItem.calculateAdjustment(100, 110, AdjustmentMethod.MarginPercent);
      expect(calc).toBe(0);

      subject = new CostItem('1', 'id');
      expect(subject.typeDisplayName).toBe('Cost Item');
    });
  });
});
