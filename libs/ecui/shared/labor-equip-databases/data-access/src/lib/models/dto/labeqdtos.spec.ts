import { MockLabEqCrewDto } from './mock-lab-eq-crew-dto';
import { MockLabEqDbDto } from './mock-lab-eq-db-dto';
import { MockLabEqRateTableDto } from './mock-lab-eq-rate-table-dto';
import { MockLabEqRateTableMemberDto } from './mock-lab-eq-rate-table-member-dto';
import { MockLabEqTradeDto } from './mock-lab-eq-trade-dto';

describe("LabEqDtos", () => {

  it("coverage", () => { // COVERAGE_ONLY

    expect(MockLabEqDbDto.getMockDbs().length).toBeGreaterThan(0);
    expect(MockLabEqTradeDto.getMockTrades().length).toBeGreaterThan(0);
    expect(MockLabEqCrewDto.getMockCrews().length).toBeGreaterThan(0);
    expect(MockLabEqRateTableDto.getMockRateTables().length).toBeGreaterThan(0);
    expect(MockLabEqRateTableMemberDto.getMockRateTableMembers().length).toBeGreaterThan(0);
  });
});