import { CostDto } from "../dto/costlibraries/cost";
import { Cost } from "./cost";
import { ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';

describe('Cost', () => {
  let subject: Cost;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new Cost();
  });

  describe('fromDto', () => {
    it('should map basic fields from DTO when called with empty lookup arrays', () => {
      const dto = new CostDto();
      dto.code = "1";
      dto.conversion = 2;
      dto.unitCost = 3;
      dto.rate = 4;
      dto.quantityAdjustment = 5;
      dto.flags = 7;

      const cost = Cost.fromDto(dto, [], [], []);

      expect(cost.code).toBe("1");
      expect(cost.conversion).toBe(2);
      expect(cost.unitCost).toBe(3);
      expect(cost.rate).toBe(4);
      expect(cost.quantityAdjustment).toBe(5);
      expect(cost.flags).toBe(7);
    });

    it('should default flags to 0 when dto flags is undefined', () => {
      const dto = new CostDto();
      dto.flags = undefined;

      const cost = Cost.fromDto(dto, [], [], []);

      expect(cost.flags).toBe(0);
    });

    it('should resolve jobCostCategory from systemWbsTypes when jobCostCategoryId matches', () => {
      const dto = new CostDto();
      dto.jobCostCategoryId = "jcc1";
      const mockWbsItem: any = { id: 'jcc1' };
      const mockWbsType: any = { isJobCostCategory: true, wbsItems: [mockWbsItem] };

      const cost = Cost.fromDto(dto, [mockWbsType], [], []);

      expect(cost.jobCostCategory).toBe(mockWbsItem);
    });

    it('should leave jobCostCategory undefined when no WbsType has isJobCostCategory true', () => {
      const dto = new CostDto();
      dto.jobCostCategoryId = "jcc1";
      const mockWbsType: any = { isJobCostCategory: false, wbsItems: [{ id: 'jcc1' }] };

      const cost = Cost.fromDto(dto, [mockWbsType], [], []);

      expect(cost.jobCostCategory).toBeUndefined();
    });

    it('should resolve costCenter from costCenters when costCenterId matches', () => {
      const dto = new CostDto();
      dto.costCenterId = "cc1";
      const mockCostCenter: any = { id: 'cc1', name: 'Center 1' };

      const cost = Cost.fromDto(dto, [], [], [mockCostCenter]);

      expect(cost.costCenter).toBe(mockCostCenter);
    });

    it('should resolve costType from systemCostTypes when costTypeId matches', () => {
      const dto = new CostDto();
      dto.costTypeId = "ct1";
      const mockCostType: any = { id: 'ct1', name: 'Type 1' };

      const cost = Cost.fromDto(dto, [], [mockCostType], []);

      expect(cost.costType).toBe(mockCostType);
    });
  });

  describe('toDto', () => {
    it('should map basic fields to DTO when called', () => {
      subject.code = "1";
      subject.conversion = 2;
      subject.unitCost = 3;
      subject.rate = 4;
      subject.quantityAdjustment = 5;

      const dto = subject.toDto();

      expect(dto.code).toBe("1");
      expect(dto.conversion).toBe(2);
      expect(dto.unitCost).toBe(3);
      expect(dto.rate).toBe(4);
      expect(dto.quantityAdjustment).toBe(5);
    });

    it('should set costTypeId in DTO when costType is defined', () => {
      subject.costType = { id: 'ct1' } as any;

      const dto = subject.toDto();

      expect(dto.costTypeId).toBe('ct1');
    });

    it('should set costTypeId to undefined in DTO when costType is not set', () => {
      subject.costType = undefined;

      const dto = subject.toDto();

      expect(dto.costTypeId).toBeUndefined();
    });

    it('should set costCenterId in DTO when costCenter is defined', () => {
      subject.costCenter = { id: 'cc1' } as any;

      const dto = subject.toDto();

      expect(dto.costCenterId).toBe('cc1');
    });

    it('should set jobCostCategoryId in DTO when jobCostCategory is defined', () => {
      subject.jobCostCategory = { id: 'jcc1' } as any;

      const dto = subject.toDto();

      expect(dto.jobCostCategoryId).toBe('jcc1');
    });
  });

  describe('conversionInverted', () => {
    it('should set conversion to reciprocal when conversionInverted is set to a non-zero value', () => {
      subject.conversionInverted = 5;

      expect(subject.conversion).toBe(1 / 5);
      expect(subject.conversionInverted).toBe(5);
    });

    it('should set conversion to zero when conversionInverted is set to zero', () => {
      subject.conversionInverted = 0;

      expect(subject.conversion).toBe(0);
    });

    it('should return zero when conversion is zero', () => {
      subject.conversion = 0;

      expect(subject.conversionInverted).toBe(0);
    });
  });

  describe('conversionByUnit', () => {
    it('should return conversion directly when conversionByUnitIsInverted is false', () => {
      subject.conversionByUnitIsInverted = false;
      subject.conversion = 6;

      expect(subject.conversionByUnit).toBe(6);
    });

    it('should set conversion directly when conversionByUnitIsInverted is false', () => {
      subject.conversionByUnitIsInverted = false;
      subject.conversionByUnit = 5;

      expect(subject.conversion).toBe(5);
      expect(subject.conversionByUnit).toBe(5);
    });

    it('should return inverted conversion when conversionByUnitIsInverted is true', () => {
      subject.conversionByUnitIsInverted = false;
      subject.conversion = 5;
      subject.conversionByUnitIsInverted = true;

      expect(subject.conversionByUnit).toBe(1 / 5);
    });

    it('should set conversion via reciprocal when conversionByUnitIsInverted is true', () => {
      subject.conversionByUnitIsInverted = true;
      subject.conversionByUnit = 5;

      expect(subject.conversion).toBe(1 / 5);
      expect(subject.conversionByUnit).toBe(5);
    });
  });

  describe('conversionUnit', () => {
    it('should set conversionByUnitIsInverted to true and return QtyPerTime when conversionUnit is set to QtyPerTime', () => {
      subject.conversionUnit = ConversionUnitKey.QtyPerTime;

      expect(subject.conversionUnit).toBe(ConversionUnitKey.QtyPerTime);
      expect(subject.conversionByUnitIsInverted).toBe(true);
    });

    it('should set conversionByUnitIsInverted to false and return TimePerQty when conversionUnit is set to TimePerQty', () => {
      subject.conversionUnit = ConversionUnitKey.TimePerQty;

      expect(subject.conversionUnit).toBe(ConversionUnitKey.TimePerQty);
      expect(subject.conversionByUnitIsInverted).toBe(false);
    });

    it('should not change conversionUnit when an invalid value is provided', () => {
      subject.conversionUnit = ConversionUnitKey.TimePerQty;
      subject.conversionUnit = "garbage";

      expect(subject.conversionUnit).toBe(ConversionUnitKey.TimePerQty);
    });
  });
});
