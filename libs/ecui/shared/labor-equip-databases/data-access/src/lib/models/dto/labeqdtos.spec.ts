import { TestBed } from '@angular/core/testing';
import {
  MockLabEqCrewDto,
  MockLabEqDbDto,
  MockLabEqRateTableDto,
  MockLabEqRateTableMemberDto,
  MockLabEqTradeDto
  } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

  describe("LabEqDtos", () => {

    it("coverage", () => {

      expect(MockLabEqDbDto.getMockDbs().length).toBeGreaterThan(0); 
      expect(MockLabEqTradeDto.getMockTrades().length).toBeGreaterThan(0); 
      expect(MockLabEqCrewDto.getMockCrews().length).toBeGreaterThan(0); 
      expect(MockLabEqRateTableDto.getMockRateTables().length).toBeGreaterThan(0); 
      expect(MockLabEqRateTableMemberDto.getMockRateTableMembers().length).toBeGreaterThan(0); 
    });
  });