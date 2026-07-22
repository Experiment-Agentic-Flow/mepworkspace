import {
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqType,
  MockLabEqCrewDto,
  MockLabEqDbDto,
  MockLabEqRateTableDto,
  MockLabEqRateTableMemberDto,
  MockLabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ChooseCrewState } from './choose-crew-state';

describe('ChooseCrewState', () => {
  let databases: LabEqDbDto[];
  let crews: LabEqCrewDto[];
  let trades: LabEqTradeDto[];
  let rateTables: LabEqRateTableDto[];
  let rateTableMembers: LabEqRateTableMemberDto[];
  let state: ChooseCrewState;

  beforeEach(() => {
    jest.resetAllMocks();
    databases = MockLabEqDbDto.getMockDbs();
    crews = MockLabEqCrewDto.getMockCrews();
    trades = MockLabEqTradeDto.getMockTrades();
    rateTables = MockLabEqRateTableDto.getMockRateTables();
    rateTableMembers = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    state = new ChooseCrewState();
  });

  describe('loadData', () => {
    it('should set labEqType to Labor when loadData is called', () => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
      expect(state.labEqType).toEqual(LabEqType.Labor);
    });

    it('should populate all data collections when loadData is called', () => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
      expect(state.allDatabases).toEqual(databases);
      expect(state.allTrades).toEqual(trades);
      expect(state.allCrews).toEqual(crews);
      expect(state.allRateTables).toEqual(rateTables);
      expect(state.allRateTableMembers).toEqual(rateTableMembers);
    });

    it('should auto-select first database and filter crews when loadData is called', () => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
      const db1Crews = crews.filter((c) => c.databaseId === databases[0].id);
      expect(state.selectedDatabase).toEqual(databases[0]);
      expect(state.crews.length).toEqual(db1Crews.length + 1); // +1 for blank crew
    });

    it('should auto-select first rate table and its first column when loadData is called', () => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
      expect(state.selectedRateTable).toEqual(rateTables[0]);
      expect(state.selectedColumn).toEqual(rateTables[0].baseRateColumns[0]);
    });

    it('should not auto-select a crew and should initialise calculation to zero when loadData is called', () => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
      expect(state.selectedCrew).toBeUndefined();
      expect(state.crewMemberRows).toEqual([]);
      expect(state.crewRate).toEqual(0);
      expect(state.compositeRate).toEqual(0);
      expect(state.crewQuantity).toEqual(0);
    });
  });

  describe('setSelectedDatabase', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should filter crews and rate tables to the selected database when setSelectedDatabase is called', () => {
      const db2 = databases[1]; // "Labor Db 2"
      state.setSelectedDatabase(db2);
      const expectedRateTables = rateTables.filter((rt) => rt.databaseId === db2.id);
      state.crews.slice(1).forEach((crew) => expect(crew.databaseId).toEqual(db2.id));
      expect(state.rateTables).toEqual(expectedRateTables);
      expect(state.selectedDatabase).toEqual(db2);
    });

    it('should set crews to only a blank entry and clear rate tables when setSelectedDatabase is called with undefined', () => {
      state.setSelectedDatabase(undefined);
      expect(state.crews.length).toEqual(1);
      expect(state.crews[0].id).toBeNull();
      expect(state.rateTables).toEqual([]);
      expect(state.selectedCrew).toBeUndefined();
    });

    it('should clear selectedCrew when setSelectedDatabase is called with a database that does not contain the current crew', () => {
      state.setSelectedDatabase(databases[0]); // db1 — loads CARP and others
      state.setSelectedCrew(crews[0]); // CARP (db1)
      expect(state.selectedCrew).toEqual(crews[0]);

      state.setSelectedDatabase(databases[1]); // db2 — has no crews
      expect(state.selectedCrew).toBeUndefined();
    });

    it('should clear selectedRateTable and columns when setSelectedDatabase is called with a database that does not contain the current rate table', () => {
      // After loadData, selectedRateTable is rt1 ("Seattle" in db1)
      state.setSelectedDatabase(databases[1]); // db2 does not have "Seattle"
      expect(state.selectedRateTable).toBeUndefined();
      expect(state.rateTableColumns).toEqual([]);
      expect(state.selectedColumn).toBeUndefined();
    });
  });

  describe('setSelectedCrew', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should set selectedCrew when setSelectedCrew is called with a valid crew in the current database', () => {
      const crew = crews[0]; // CARP in db1
      state.setSelectedCrew(crew);
      expect(state.selectedCrew).toEqual(crew);
    });

    it('should clear selectedCrew when setSelectedCrew is called with undefined', () => {
      state.setSelectedCrew(crews[0]);
      state.setSelectedCrew(undefined);
      expect(state.selectedCrew).toBeUndefined();
    });

    it('should clear selectedCrew when setSelectedCrew is called with a crew not present in the current crews list', () => {
      const invalidCrew = new LabEqCrewDto();
      invalidCrew.id = 'nonexistent-id';
      state.setSelectedCrew(invalidCrew);
      expect(state.selectedCrew).toBeUndefined();
    });
  });

  describe('setSelectedRateTable', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should set selectedRateTable and rateTableColumns when setSelectedRateTable is called with a valid rate table', () => {
      const rateTable = rateTables[0]; // "Seattle" in db1
      state.setSelectedRateTable(rateTable);
      expect(state.selectedRateTable).toEqual(rateTable);
      expect(state.rateTableColumns).toEqual(rateTable.baseRateColumns);
    });

    it('should clear selectedRateTable and columns when setSelectedRateTable is called with undefined', () => {
      state.setSelectedRateTable(undefined);
      expect(state.selectedRateTable).toBeUndefined();
      expect(state.rateTableColumns).toEqual([]);
      expect(state.selectedColumn).toBeUndefined();
    });

    it('should clear selectedRateTable when setSelectedRateTable is called with a rate table not in the current list', () => {
      const invalidRateTable = new LabEqRateTableDto();
      invalidRateTable.id = 'nonexistent-rt';
      state.setSelectedRateTable(invalidRateTable);
      expect(state.selectedRateTable).toBeUndefined();
    });

    it('should retain selectedColumn when setSelectedRateTable is called with a table that contains the same column name', () => {
      // After loadData selectedColumn = rateTables[0].baseRateColumns[0] ("Base rate")
      const column = rateTables[0].baseRateColumns[0];
      expect(state.selectedColumn).toEqual(column);

      state.setSelectedRateTable(rateTables[0]); // "Seattle" also has "Base rate"
      expect(state.selectedColumn).toEqual(column);
    });
  });

  describe('setSelectedColumn', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should set selectedColumn when setSelectedColumn is called with a valid column', () => {
      const column = rateTables[0].baseRateColumns[1]; // "Overtime"
      state.setSelectedColumn(column);
      expect(state.selectedColumn).toEqual(column);
    });

    it('should clear selectedColumn when setSelectedColumn is called with undefined', () => {
      state.setSelectedColumn(undefined);
      expect(state.selectedColumn).toBeUndefined();
    });

    it('should clear selectedColumn when setSelectedColumn is called with a column not in the selected rate table', () => {
      const invalidColumn = { id: 'nonexistent', name: 'NonExistentColumn' };
      state.setSelectedColumn(invalidColumn);
      expect(state.selectedColumn).toBeUndefined();
    });
  });

  describe('init', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should select database by name when init is called with a databaseName', () => {
      state.init('', databases[0].name);
      expect(state.selectedDatabase).toEqual(databases[0]);
    });

    it('should select rate table by name when init is called with a rateTableName', () => {
      state.init('', databases[0].name, rateTables[0].name); // "Seattle"
      expect(state.selectedRateTable).toEqual(rateTables[0]);
    });

    it('should select crew by code when init is called with a crewCode present in the database', () => {
      state.init(crews[0].code, databases[0].name); // CARP in db1
      expect(state.selectedCrew).toEqual(crews[0]);
    });

    it('should clear selectedCrew when init is called with an empty crewCode', () => {
      state.setSelectedCrew(crews[0]);
      state.init('');
      expect(state.selectedCrew).toBeUndefined();
    });

    it('should select database rate table and crew together when init is called with all parameters', () => {
      state.init(crews[1].code, databases[0].name, rateTables[0].name);
      expect(state.selectedDatabase).toEqual(databases[0]);
      expect(state.selectedRateTable).toEqual(rateTables[0]);
      expect(state.selectedCrew).toEqual(crews[1]);
    });
  });

  describe('calculate', () => {
    beforeEach(() => {
      state.loadData(databases, trades, crews, rateTables, rateTableMembers);
    });

    it('should reset to empty state when calculate is called with no selected crew', () => {
      expect(state.crewMemberRows).toEqual([]);
      expect(state.crewRate).toEqual(0);
      expect(state.compositeRate).toEqual(0);
      expect(state.crewQuantity).toEqual(0);
    });

    it('should produce crewMemberRows with one row per crew member plus a grand total when calculate is called with a crew', () => {
      const crew = crews[1]; // CLAB — single member {t3, qty:1}
      state.setSelectedCrew(crew);
      expect(state.crewMemberRows.length).toEqual(crew.crewMembers.length + 1); // +1 grand total
    });

    it('should set crewQuantity to the sum of all crew member quantities when calculate is called', () => {
      const crew = crews[0]; // CARP — members: [{t1, qty:2}, {t3, qty:2}]
      state.setSelectedCrew(crew);
      const expectedQuantity = crew.crewMembers.reduce((sum, m) => sum + m.quantity, 0);
      expect(state.crewQuantity).toEqual(expectedQuantity);
    });

    it('should assign the correct trade to each crewMemberRow when calculate is called with a crew', () => {
      const crew = crews[1]; // CLAB — member {t3}
      state.setSelectedCrew(crew);
      const memberRow = state.crewMemberRows[0];
      const expectedTrade = trades.find((t) => t.id === crew.crewMembers[0].tradeId);
      expect(memberRow.trade).toEqual(expectedTrade);
      expect(memberRow.quantity).toEqual(crew.crewMembers[0].quantity);
    });

    it('should set grand total row quantities and rates matching aggregates when calculate is called with a crew', () => {
      const crew = crews[0]; // CARP — members: [{t1, qty:2}, {t3, qty:2}]
      state.setSelectedCrew(crew);
      const grandTotalRow = state.crewMemberRows[state.crewMemberRows.length - 1];
      expect(grandTotalRow.quantity).toEqual(state.crewQuantity);
      expect(grandTotalRow.totalRate).toEqual(state.crewRate);
      expect(grandTotalRow.tradeRate).toEqual(state.compositeRate);
    });
  });
});
