import { LabEqType } from './lab-eq-db-dto';
import { LabEqCrewDto } from './labeqcrewdto';
import { MockLabEqCrewDto } from './mock-lab-eq-crew-dto';
import { MockLabEqDbDto } from './mock-lab-eq-db-dto';
import { MockLabEqRateTableDto } from './mock-lab-eq-rate-table-dto';
import { MockLabEqRateTableMemberDto } from './mock-lab-eq-rate-table-member-dto';
import { MockLabEqTradeDto } from './mock-lab-eq-trade-dto';
import { LabEqUserRateColumnType } from './user-rate-column';

describe('LabEqDtos', () => {
  it('coverage', () => {
    // COVERAGE_ONLY

    expect(MockLabEqDbDto.getMockDbs().length).toBeGreaterThan(0);
    expect(MockLabEqTradeDto.getMockTrades().length).toBeGreaterThan(0);
    expect(MockLabEqCrewDto.getMockCrews().length).toBeGreaterThan(0);
    expect(MockLabEqRateTableDto.getMockRateTables().length).toBeGreaterThan(0);
    expect(MockLabEqRateTableMemberDto.getMockRateTableMembers().length).toBeGreaterThan(0);
  });

  describe('MockLabEqDbDto', () => {
    it('should return dbs with required fields populated when getMockDbs is called', () => {
      const dbs = MockLabEqDbDto.getMockDbs();

      expect(dbs.length).toBe(4);
      dbs.forEach((db: LabEqDbDto) => {
        expect(db.id).toBeTruthy();
        expect(db.name).toBeTruthy();
        expect(db.lastModified).toBeInstanceOf(Date);
      });
    });

    it('should return both Labor and Equipment typed dbs when getMockDbs is called', () => {
      const dbs = MockLabEqDbDto.getMockDbs();

      const laborDbs = dbs.filter((db) => db.type === LabEqType.Labor);
      const equipDbs = dbs.filter((db) => db.type === LabEqType.Equipment);
      expect(laborDbs.length).toBe(2);
      expect(equipDbs.length).toBe(1);
    });

    it('should return dbs with unique ids when getMockDbs is called', () => {
      const dbs = MockLabEqDbDto.getMockDbs();
      const ids = dbs.map((db) => db.id);

      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('MockLabEqTradeDto', () => {
    it('should return trades sorted alphabetically by code when getMockTrades is called', () => {
      const trades = MockLabEqTradeDto.getMockTrades();

      for (let i = 1; i < trades.length; i++) {
        expect(trades[i - 1].code <= trades[i].code).toBe(true);
      }
    });

    it('should return trades with databaseId referencing db1 when getMockTrades is called', () => {
      const trades = MockLabEqTradeDto.getMockTrades();

      trades.forEach((trade) => {
        expect(trade.databaseId).toBe('db1');
        expect(trade.id).toBeTruthy();
        expect(trade.code).toBeTruthy();
        expect(trade.lastModified).toBeInstanceOf(Date);
      });
    });
  });

  describe('MockLabEqCrewDto', () => {
    it('should return crews with crewMembers populated when getMockCrews is called', () => {
      const crews = MockLabEqCrewDto.getMockCrews();

      crews.forEach((crew: LabEqCrewDto) => {
        expect(crew.id).toBeTruthy();
        expect(crew.databaseId).toBe('db1');
        expect(crew.code).toBeTruthy();
        expect(crew.crewMembers).toBeDefined();
        expect(crew.crewMembers.length).toBeGreaterThan(0);
      });
    });

    it('should return crew with default constructor values when LabEqCrewDto is instantiated', () => {
      const crew = new LabEqCrewDto();

      expect(crew.id).toBeNull();
      expect(crew.databaseId).toBe('');
      expect(crew.code).toBe('');
      expect(crew.name).toBe('');
      expect(crew.isDeleted).toBe(false);
      expect(crew.crewMembers).toEqual([]);
    });
  });

  describe('MockLabEqRateTableDto', () => {
    it('should create a base rate column with the given name when createBaseRateColumn is called', () => {
      const column = MockLabEqRateTableDto.createBaseRateColumn('Base Rate');

      expect(column.name).toBe('Base Rate');
    });

    it('should create a user rate column with percent type when createUserRateColumn is called with isPercent true', () => {
      const column = MockLabEqRateTableDto.createUserRateColumn('Fringe', true, 15, false);

      expect(column.name).toBe('Fringe');
      expect(column.valueType).toBe(LabEqUserRateColumnType.Percent);
      expect(column.value).toBe(15);
      expect(column.applyToEntireColumn).toBe(false);
      expect(column.id).toBeTruthy();
    });

    it('should create a user rate column with amount type when createUserRateColumn is called with isPercent false', () => {
      const column = MockLabEqRateTableDto.createUserRateColumn('Overhead', false, 5.5, true);

      expect(column.name).toBe('Overhead');
      expect(column.valueType).toBe(LabEqUserRateColumnType.Amount);
      expect(column.value).toBe(5.5);
      expect(column.applyToEntireColumn).toBe(true);
    });

    it('should return rate tables with correct structure and relationships when getMockRateTables is called', () => {
      const rateTables = MockLabEqRateTableDto.getMockRateTables();

      expect(rateTables.length).toBe(4);
      const seattle = rateTables.find((rt) => rt.name === 'Seattle');
      expect(seattle).toBeDefined();
      expect(seattle.id).toBe('rt1');
      expect(seattle.databaseId).toBe('db1');
      expect(seattle.baseRateColumns.length).toBe(2);
      expect(seattle.userRateColumns.length).toBe(2);
    });
  });

  describe('MockLabEqRateTableMemberDto', () => {
    it('should return rate table members with base rates and user rates when getMockRateTableMembers is called', () => {
      const members = MockLabEqRateTableMemberDto.getMockRateTableMembers();

      expect(members.length).toBe(4);
      members.forEach((member) => {
        expect(member.id).toBeTruthy();
        expect(member.databaseId).toBe('db1');
        expect(member.rateTableId).toBe('rt1');
        expect(member.tradeId).toBeTruthy();
      });
    });

    it('should return members with memberBaseRates referencing valid base rate column ids when getMockRateTableMembers is called', () => {
      const members = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      const firstMember = members[0];

      expect(firstMember.memberBaseRates.length).toBe(2);
      expect(firstMember.memberBaseRates[0].baseRateColumnId).toBe('brc1');
      expect(firstMember.memberBaseRates[1].baseRateColumnId).toBe('brc2');
      expect(firstMember.memberUserRates.length).toBeGreaterThan(0);
    });
  });
});
