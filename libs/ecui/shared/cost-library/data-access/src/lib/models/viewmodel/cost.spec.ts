import { CostDto } from "../dto/costlibraries/cost";
import { Cost } from "./cost";
import { ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';

describe('Cost', () => {
  let subject: Cost;

  beforeEach(() => {
    subject = new Cost();
  });

  describe('fromDto', () => {
    it('should fromDto', () => {
      let dto = new CostDto();
      dto.code = "1";
      dto.conversion = 2;
      dto.jobCostCategoryId = "id5";
      dto.unitCost = 3;
      dto.rate = 4;
      dto.quantityAdjustment = 5;

      const cost = Cost.fromDto(dto, [], [], []);
      expect(cost.code).toBe("1");
      expect(cost.conversion).toBe(2);
      expect(cost.unitCost).toBe(3);
      expect(cost.rate).toBe(4);
      expect(cost.quantityAdjustment).toBe(5);
    });
  });

  describe('toDto', () => {
    it('should toDto', () => {
      subject.code = "1";
      subject.conversion = 2;
      subject.unitCost = 3;
      subject.rate = 4;
      subject.quantityAdjustment = 5;
      let dto = subject.toDto();
      expect(dto.code).toBe("1");
      expect(subject.conversion).toBe(2);
      expect(subject.unitCost).toBe(3);
      expect(subject.rate).toBe(4);
      expect(subject.quantityAdjustment).toBe(5);
    });
  });

  describe('general', () => {
    it('should get and set', () => {
      subject.conversionInverted = 5;
      expect(subject.conversionInverted).toBe(5);
      expect(subject.conversion).toBe(1 / 5);

      subject.conversionByUnitIsInverted = false;
      subject.conversion = 6;
      expect(subject.conversionByUnit).toBe(6);
      subject.conversionByUnit = 5;
      expect(subject.conversionByUnit).toBe(5);
      subject.conversionByUnitIsInverted = true;
      expect(subject.conversionByUnit).toBe(1 / 5);

      subject.conversionUnit = ConversionUnitKey.QtyPerTime;
      expect(subject.conversionUnit).toBe(ConversionUnitKey.QtyPerTime);
      subject.conversionUnit = ConversionUnitKey.TimePerQty;
      expect(subject.conversionUnit).toBe(ConversionUnitKey.TimePerQty);
      subject.conversionUnit = "garbage";
      expect(subject.conversionUnit).toBe(ConversionUnitKey.TimePerQty);
    });
  });
});
