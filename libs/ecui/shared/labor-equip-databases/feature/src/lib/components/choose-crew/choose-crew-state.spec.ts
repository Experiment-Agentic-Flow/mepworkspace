import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType, MockLabEqCrewDto, MockLabEqDbDto, MockLabEqRateTableDto, MockLabEqRateTableMemberDto, MockLabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { ChooseCrewState } from "./choose-crew-state";



describe('ChooseCrewState', () => {
    let databases: LabEqDbDto[];
    let crews: LabEqCrewDto[];
    let trades: LabEqTradeDto[];
    let rateTables: LabEqRateTableDto[];
    let rateTableMembers: LabEqRateTableMemberDto[];

    beforeEach(() => {
      databases = MockLabEqDbDto.getMockDbs();
      crews = MockLabEqCrewDto.getMockCrews();
      trades = MockLabEqTradeDto.getMockTrades();
      rateTables = MockLabEqRateTableDto.getMockRateTables();
      rateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    });

    it('should loadData', () => {
        const cs = new ChooseCrewState();
        cs.loadData(databases, trades, crews, rateTables, rateTableMembers);
        cs.setSelectedDatabase(databases[0]);
        cs.setSelectedCrew(crews[0]);
        cs.setSelectedRateTable(rateTables[0]);        
        cs.setSelectedColumn(rateTables[0].baseRateColumns[0]);
        cs.init(crews[1].code, databases[0].name, rateTables[0].name);
        expect(cs.labEqType).toEqual(LabEqType.Labor);
    });
});
