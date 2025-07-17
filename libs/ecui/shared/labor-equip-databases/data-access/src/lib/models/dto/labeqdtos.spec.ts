import { MockLabEqCrewDto } from './labeqcrewdto';
import { MockLabEqDbDto } from './labeqdbdto';
import { MockLabEqRateTableDto } from './labeqratetabledto';
import { MockLabEqRateTableMemberDto } from './labeqratetablememberdto';
import { MockLabEqTradeDto } from './labeqtradedto';

  describe("LabEqDtos", () => {

    it("coverage", () => {

      expect(MockLabEqDbDto.getMockDbs().length).toBeGreaterThan(0); 
      expect(MockLabEqTradeDto.getMockTrades().length).toBeGreaterThan(0); 
      expect(MockLabEqCrewDto.getMockCrews().length).toBeGreaterThan(0); 
      expect(MockLabEqRateTableDto.getMockRateTables().length).toBeGreaterThan(0); 
      expect(MockLabEqRateTableMemberDto.getMockRateTableMembers().length).toBeGreaterThan(0); 
    });
  });