import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";
import { LaborCustomDataField } from "./labor-custom-data-field";
import { LaborValues } from '@hcworkspace/shared/content/provider/model';
import { LaborHelperService } from "./labor-helper.service";
import { TestBed } from "@angular/core/testing";

describe('LaborHelperService', () => {
  let laborHelperService:LaborHelperService; 
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LaborHelperService],
    });
    laborHelperService = TestBed.inject(LaborHelperService);
  });
  describe('getLaborDataField', () => {
   
    it('should return Labor3Hours when laborUnits is LaborUnits.Labor3', () => {
      const laborUnits = LaborUnits.Labor3;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.Labor3Hours);
    });

    it('should return Labor2Hours when laborUnits is LaborUnits.Labor2', () => {
      const laborUnits = LaborUnits.Labor2;   
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.Labor2Hours);
    });
    
    it('should return LaborHours when laborUnits is LaborUnits.TrimbleLabor', () => {
      const laborUnits = LaborUnits.TrimbleLabor;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.LaborHours);
    });

    it('should return NECANormal when laborUnits is LaborUnits.NECANormal', () => {
      const laborUnits = LaborUnits.NECANormal;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.NECANormal);
    });

    it('should return NECADifficult when laborUnits is LaborUnits.NECADifficult', () => {
      const laborUnits = LaborUnits.NECADifficult;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.NECADifficult);
    });

    it('should return NECAVeryDifficult when laborUnits is LaborUnits.NECAVeryDifficult', () => {
      const laborUnits = LaborUnits.NECAVeryDifficult;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBe(LaborCustomDataField.NECAVeryDifficult);
    });

    it('should return undefined when laborUnits is not recognized', () => {
      const laborUnits = 'InvalidLaborUnit' as LaborUnits;
      const result = laborHelperService.getLaborDataField(laborUnits);
      expect(result).toBeUndefined();
    });
  });

  describe('getCustomItemLaborValueFromLaborValues', () => {
    it('should return labor value from laborValues when laborUnits and laborValues are provided', () => {
      const defaultLaborHours = 8;
      const laborValues: LaborValues = {
        [LaborCustomDataField.Labor3Hours]: 6,
        [LaborCustomDataField.Labor2Hours]: 4,
        [LaborCustomDataField.LaborHours]: 2,
        [LaborCustomDataField.NECANormal]: 3,
        [LaborCustomDataField.NECADifficult]: 4,
        [LaborCustomDataField.NECAVeryDifficult]: 5,
      };
      const laborUnits = LaborUnits.TrimbleLabor;
      const result = laborHelperService.getCustomItemLaborValueFromLaborValues(defaultLaborHours, laborValues, laborUnits);
      expect(result).toBe(laborValues[LaborCustomDataField.LaborHours]);
    });

    it('should return zero when laborUnits is not provided', () => {
      const defaultLaborHours = 8;
      const laborValues: LaborValues = { [LaborCustomDataField.Labor2Hours]: 6 };
      const laborUnits = LaborUnits.Labor3;
      
      const subject = TestBed.inject(LaborHelperService);
      const result = subject.getCustomItemLaborValueFromLaborValues(defaultLaborHours, laborValues, laborUnits);
      expect(result).toBe(0);
    });

    it('should return defaultLaborHours when laborUnits or laborValues are not provided', () => {
      const defaultLaborHours = 8;
      const laborValues: LaborValues = {};
      const laborUnits = LaborUnits.Labor3;
      const result = laborHelperService.getCustomItemLaborValueFromLaborValues(defaultLaborHours, laborValues, laborUnits);
      expect(result).toBe(defaultLaborHours);
    });
  });

describe('getCustomItemLaborValueFromItemProps', () => {
    it('should return labor value from itemProps when defaultTrimbleLabor is true', () => {
      const itemProps = {
        [LaborCustomDataField.LaborHours]: 10,
      };
      const laborUnits = LaborUnits.Labor2;
      const defaultTrimbleLabor = true;
      const result = laborHelperService.getCustomItemLaborValueFromItemProps(itemProps, laborUnits, defaultTrimbleLabor);
      expect(result).toBe(itemProps[LaborCustomDataField.LaborHours]);
    });

    it('should return zero when no labor value from itemProps and defaultTrimbleLabor is true', () => {
      const itemProps = {};
      const laborUnits = LaborUnits.Labor2;
      const defaultTrimbleLabor = true;
      const result = laborHelperService.getCustomItemLaborValueFromItemProps(itemProps, laborUnits, defaultTrimbleLabor);
      expect(result).toBe(0);
    });


    it('should return labor value from itemProps based on laborUnits when defaultTrimbleLabor is false', () => {
      const itemProps = {
        [LaborCustomDataField.Labor3Hours]: 6,
        [LaborCustomDataField.Labor2Hours]: 4,
        [LaborCustomDataField.LaborHours]: 2,
      };
      const laborUnits = LaborUnits.Labor3;
      const defaultTrimbleLabor = false;
      const result = laborHelperService.getCustomItemLaborValueFromItemProps(itemProps, laborUnits, defaultTrimbleLabor);
      expect(result).toBe(itemProps[LaborCustomDataField.Labor3Hours]);
    });

    it('should return 0 when labor value is not found in itemProps', () => {
      const itemProps = {};
      const laborUnits = LaborUnits.TrimbleLabor;
      const defaultTrimbleLabor = false;
      const result = laborHelperService.getCustomItemLaborValueFromItemProps(itemProps, laborUnits, defaultTrimbleLabor);
      expect(result).toBe(0);
    });
  });
});