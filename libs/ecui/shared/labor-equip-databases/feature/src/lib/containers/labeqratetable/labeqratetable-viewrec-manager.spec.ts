import { FieldPath, TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
  ChangeType,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
  UndoableChangeField,
} from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import {
  BaseRateColumn,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqType,
  LabEqUserRateColumnType,
  MemberBaseRate,
  MemberUserRate,
  MockLabEqDbDto,
  MockLabEqRateTableDto,
  MockLabEqRateTableMemberDto,
  MockLabEqTradeDto,
  UserRateColumn,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqRateTable, LabEqRateTableMemberRow, LabEqTypeId } from './lab-eq-rate-table';
import { LabEqRateTableViewRecManager } from './labeqratetable-viewrec-manager';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { ShowCustomColumnType } from './show-custom-column-type';

describe(LabEqRateTableViewRecManager.name, () => {
  let labEqRateTableViewRecManager: LabEqRateTableViewRecManager;
  let labEqRateTable: LabEqRateTable;
  let viewState: ViewState;
  let undoRedoStack: UndoRedoStack;
  let translation;

  beforeEach(() => {
    jest.resetAllMocks();
    viewState = new ViewState();
    undoRedoStack = new UndoRedoStack();
    const trade1: LabEqTradeDto = { id: 't123', code: 'CARP', name: 'Carpenter' } as LabEqTradeDto;
    const trade2: LabEqTradeDto = { id: 't456', code: 'ELEC', name: 'Electrician' } as LabEqTradeDto;
    const trade3: LabEqTradeDto = { id: 't789', code: 'PLUM', name: 'Plumber' } as LabEqTradeDto;

    const trades = [trade1, trade2, trade3];
    const br1: MemberBaseRate = { totalRate: 10, baseRate: 10, baseRateColumnId: 'brc1' } as MemberBaseRate;
    const br2: MemberBaseRate = { totalRate: 20, baseRate: 20, baseRateColumnId: 'brc2' } as MemberBaseRate;
    const ur1: MemberUserRate = { amount: 10, value: 10, userRateColumnId: 'urc1' } as MemberUserRate;
    const ur2: MemberUserRate = { amount: 20, value: 100, userRateColumnId: 'urc2' } as MemberUserRate;
    const ur3: MemberUserRate = { amount: 10, value: 10, userRateColumnId: 'urc3' } as MemberUserRate;
    const ur4: MemberUserRate = { amount: 20, value: 100, userRateColumnId: 'urc4' } as MemberUserRate;
    const dto1: LabEqRateTableMemberDto = {
      id: 'm123',
      rateTableId: 'rt123',
      tradeId: 't123',
      databaseId: 'db123',
      memberBaseRates: [br1, br2],
      memberUserRates: [ur1, ur2],
    } as LabEqRateTableMemberDto;
    const dto2: LabEqRateTableMemberDto = {
      id: 'm456',
      rateTableId: 'rt123',
      tradeId: 't456',
      databaseId: 'db123',
      memberBaseRates: [br1],
      memberUserRates: [ur1],
    } as LabEqRateTableMemberDto;
    const dto3: LabEqRateTableMemberDto = {
      id: 'm789',
      rateTableId: 'rt123',
      tradeId: 't456',
      databaseId: 'db123',
      memberBaseRates: [br1, br2],
      memberUserRates: [ur3, ur4],
    } as LabEqRateTableMemberDto;

    labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
    labEqRateTable.name = 'Test Rate Table';
    let trade = trades.find((t) => t.id === dto1.tradeId);
    const record1 = new LabEqRateTableMemberRow(dto1, trade);
    // record1.memberBaseRates.push(br1);
    labEqRateTable.memberRows.push(record1);

    trade = trades.find((t) => t.id === dto2.tradeId);
    const record2 = new LabEqRateTableMemberRow(dto2, trade);
    // record2.memberBaseRates.push(br2);
    labEqRateTable.memberRows.push(record2);

    trade = trades.find((t) => t.id === dto3.tradeId);
    const record3 = new LabEqRateTableMemberRow(dto3, trade);
    labEqRateTable.memberRows.push(record3);

    const urc1: UserRateColumn = {
      id: 'urc1',
      name: 'URC1',
      valueType: LabEqUserRateColumnType.Amount,
      sumTo: ['brc1'],
      applyTo: '',
    } as UserRateColumn;
    const urc2: UserRateColumn = {
      id: 'urc1',
      name: 'URC2',
      valueType: LabEqUserRateColumnType.Percent,
      sumTo: ['brc2'],
      applyTo: 'urc1',
    } as UserRateColumn;
    const urc3: UserRateColumn = {
      id: 'urc1',
      name: 'URC1',
      valueType: LabEqUserRateColumnType.Amount,
      sumTo: [],
      applyTo: '',
    } as UserRateColumn;
    const urc4: UserRateColumn = {
      id: 'urc1',
      name: 'URC2',
      valueType: LabEqUserRateColumnType.Percent,
      sumTo: [],
      applyTo: '',
    } as UserRateColumn;
    const brc1: BaseRateColumn = { id: 'brc1', name: 'BRC1' } as BaseRateColumn;
    const brc2: BaseRateColumn = { id: 'brc2', name: 'BRC2' } as BaseRateColumn;

    labEqRateTable.labEqRateTableDto.userRateColumns = [urc1, urc2, urc3, urc4];
    labEqRateTable.labEqRateTableDto.baseRateColumns = [brc1, brc2];

    labEqRateTableViewRecManager = new LabEqRateTableViewRecManager(
      viewState,
      LabEqTypeId.RateTableMemberRowTypeId,
      translation,
      undoRedoStack
    );
    labEqRateTableViewRecManager.viewRecParent = labEqRateTable;
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(labEqRateTableViewRecManager).toBeTruthy();
    });
  });

  describe('createBlankItem', () => {
    it('should return a new LabEqRateTableMemberRow when typeId matches RateTableMemberRowTypeId', () => {
      const blank = labEqRateTableViewRecManager.createBlankItem(LabEqTypeId.RateTableMemberRowTypeId);
      expect(blank).toBeInstanceOf(LabEqRateTableMemberRow);
      expect((blank as LabEqRateTableMemberRow).isNewItem).toBe(true);
    });

    it('should return undefined when typeId does not match RateTableMemberRowTypeId', () => {
      const blank = labEqRateTableViewRecManager.createBlankItem('junk');
      expect(blank).toBeUndefined();
    });
  });

  describe('resolveToRecsAndField', () => {
    it('should return the entity in viewRecs when recTypeIdTo matches entity typeId', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];

      const resolved = labEqRateTableViewRecManager.resolveToRecsAndField(
        item,
        'anything',
        LabEqTypeId.RateTableMemberRowTypeId
      );
      expect(resolved.viewRecs.length).toBe(1);
      expect(resolved.viewRecs[0]).toBe(item);
      expect(resolved.fieldName).toBe('anything');
    });

    it('should return empty viewRecs when recTypeIdTo does not match entity typeId', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];

      const resolved = labEqRateTableViewRecManager.resolveToRecsAndField(item, 'anything', 'some-other-typeId');
      expect(resolved.viewRecs.length).toBe(0);
      expect(resolved.fieldName).toBe('anything');
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should return a TrackableChangeUpdate and recalculate totalRates when memberUserRates amount field changes', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];
      item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      const dbs = MockLabEqDbDto.getMockDbs();
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      item.labEqRateTable.labEqRateTableDto = tbls[0];
      item.memberDto = mem[0];
      let members: LabEqRateTableMemberRow[] = [];
      for (let i = 0; i < mem.length; i++) {
        members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
      }
      item.labEqRateTable.memberRows = members;
      let resolved = item.recalcOnFieldChange('memberUserRates[0].amount', 10, 20);
      expect(resolved).toBeTruthy();
      expect(resolved.idOfRow).toEqual(item.id);
      expect(resolved.typeIdOfRecord).toEqual(LabEqTypeId.RateTableMemberRowTypeId);
      expect(item.memberBaseRates[0].totalRate).toEqual(0);
      expect(item.memberBaseRates[1].totalRate).toEqual(44);
      expect(item.memberUserRates[0].amount).toEqual(3);
    });

    it('should return a TrackableChangeUpdate and recalculate totalRates when memberBaseRates baseRate field changes', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];
      item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      const dbs = MockLabEqDbDto.getMockDbs();
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      item.labEqRateTable.labEqRateTableDto = tbls[0];
      item.memberDto = mem[0];
      let members: LabEqRateTableMemberRow[] = [];
      for (let i = 0; i < mem.length; i++) {
        members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
      }
      item.labEqRateTable.memberRows = members;

      let resolved1 = item.recalcOnFieldChange('memberBaseRates[0].baseRate', item.memberBaseRates[0].baseRate, 100);
      expect(resolved1).toBeTruthy();
      expect(resolved1.idOfRow).toEqual(item.id);
      expect(resolved1.typeIdOfRecord).toEqual(LabEqTypeId.RateTableMemberRowTypeId);
      expect(item.memberBaseRates[0].totalRate).toEqual(20);
      expect(item.memberBaseRates[1].totalRate).toEqual(44);
      expect(item.memberUserRates[0].amount).toEqual(3);
    });

    it('should return a TrackableChangeUpdate and recalculate all member totalRates when isSettingsChanged is true and field is amount', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      let item = recs[0];
      item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      const dbs = MockLabEqDbDto.getMockDbs();
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      item.labEqRateTable.labEqRateTableDto = tbls[0];
      item.labEqRateTable.baseRateColumns = tbls[0].baseRateColumns;
      item.labEqRateTable.userRateColumns = tbls[0].userRateColumns;
      item.memberDto = mem[0];
      item.memberDto.memberBaseRates = mem[0].memberBaseRates;
      item.memberDto.memberUserRates = mem[0].memberUserRates;
      let members: LabEqRateTableMemberRow[] = [];
      for (let i = 0; i < mem.length; i++) {
        members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
      }
      item = members[0];
      let resolved = item.recalcOnFieldChange('memberUserRates[0].amount', item.memberUserRates[0].amount, 20, true);
      expect(resolved).toBeTruthy();
      expect(resolved.idOfRow).toEqual(item.id);
      expect(resolved.typeIdOfRecord).toEqual(LabEqTypeId.RateTableMemberRowTypeId);
      expect(item.memberBaseRates[0].totalRate).toEqual(0);
      expect(item.memberBaseRates[1].totalRate).toEqual(44);
      expect(item.memberUserRates[0].amount).toEqual(3);
      expect(item.memberUserRates[1].amount).toEqual(undefined);
    });

    it('should return a TrackableChangeUpdate and preserve original rate values when isSettingsChanged is true and field is percent rate', () => {
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      let item = recs[0];
      item.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      item.labEqRateTable.labEqRateTableDto = tbls[0];
      item.labEqRateTable.baseRateColumns = tbls[0].baseRateColumns;
      item.labEqRateTable.userRateColumns = tbls[0].userRateColumns;
      item.memberDto = mem[0];
      item.memberDto.memberBaseRates = mem[0].memberBaseRates;
      item.memberDto.memberUserRates = mem[0].memberUserRates;
      let members: LabEqRateTableMemberRow[] = [];
      for (let i = 0; i < mem.length; i++) {
        members.push(new LabEqRateTableMemberRow(mem[i], trades[i]));
      }
      item = members[0];
      let resolved1 = item.recalcOnFieldChange('memberUserRates[1].value', item.memberUserRates[1].value, 20, true);
      expect(resolved1).toBeTruthy();
      expect(resolved1.idOfRow).toEqual(item.id);
      expect(resolved1.typeIdOfRecord).toEqual(LabEqTypeId.RateTableMemberRowTypeId);
      expect(item.memberUserRates[0].value).toEqual(10);
      expect(item.memberUserRates[1].value).toEqual(undefined);
    });

    it('should recalcOnFieldChange', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];

      let resolved = item.recalcOnFieldChange('name', 'hello', 'goodbye');
      expect(resolved).toBeTruthy();
    });
  });

  describe('fieldValueSetter', () => {
    it('should setFieldvalue', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];

      let resolved = labEqRateTableViewRecManager.fieldValueSetter(item, 'name', 'hello');
      expect(resolved).toBeTruthy();
    });
  });

  describe('fieldValueCopier', () => {
    it('should copyFieldValue', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const itemFrom = recs[0];
      const itemTo = recs[1];

      let something = labEqRateTableViewRecManager.fieldValueCopier(itemFrom, itemTo, 'name');
      expect(something).toBeTruthy();
    });
  });

  describe('fieldWasChanged', () => {
    it('should fieldWasChanged', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      let item = recs[0];
      let resolved = labEqRateTableViewRecManager.fieldWasChanged(
        item,
        FieldPath.nameof<LabEqRateTableMemberRow>('name'),
        'hello',
        ChangeMethod.CellEdit
      );
      expect(resolved).toBeTruthy();
    });
  });

  describe('fieldWasChangedTrackableChange', () => {
    it('should fieldWasChangedTrackableChange', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      let item = recs[0];
      const trackableChangeUpdate = new TrackableChangeUpdate(
        item.id,
        item.id,
        LabEqTypeId.RateTableMemberRowTypeId,
        'code',
        'CARP',
        'CARP2'
      );
      trackableChangeUpdate.changeMethod = ChangeMethod.CellEdit;

      let change = labEqRateTableViewRecManager.fieldWasChangedTrackableChange(item, trackableChangeUpdate, undefined);
      expect(change).toBeTruthy();
    });

    it('should return true when record has modified properties', () => {
      // COVERAGE_ONLY
      const rec = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      rec.hidden = !rec.hidden;
      rec.isDeleted = !rec.isDeleted;
      rec.tradeId = rec.tradeId + ' ';
      rec.rateTableId = rec.rateTableId + ' ';

      const trackableChangeUpdate = new TrackableChangeUpdate(
        rec.id,
        rec.id,
        LabEqTypeId.RateTableMemberRowTypeId,
        'code',
        'CARP',
        'CARP2'
      );
      trackableChangeUpdate.changeMethod = ChangeMethod.CellEdit;

      let change = labEqRateTableViewRecManager.fieldWasChangedTrackableChange(rec, trackableChangeUpdate, undefined);
      expect(change).toBeTruthy();
    });
  });

  describe('general', () => {
    it('Coverage', () => {
      // COVERAGE_ONLY
      const recs = labEqRateTable.memberRows;
      const rec = recs.find((i) => i.code == 'CARP');
      expect(
        labEqRateTableViewRecManager.fieldValueFormatter(rec, 'Name', 'name', DataType.String, undefined, undefined)
      ).toBeDefined();

      labEqRateTableViewRecManager.rowWasDeleted(rec, ChangeMethod.RowDelete);
      labEqRateTableViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.Edit);
      labEqRateTableViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Edit);

      labEqRateTableViewRecManager.fieldValueStyler(undefined, '', '', DataType.String);
      labEqRateTableViewRecManager.doUndoRedoFieldChange({} as UndoableChangeField, false, undefined);
      labEqRateTableViewRecManager.doUndoRedoAddChange({} as UndoableChangeAddRecord, false, undefined);
      labEqRateTableViewRecManager.doUndoRedoDeleteChange({} as UndoableChangeDeleteRecord, false, undefined);
    });

    it('should set and get labEqRateTableDto model values', () => {
      let labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      labEqRateTable.id = 'rate table';
      labEqRateTable.databaseId = 'db1';
      labEqRateTable.currency = 'USD';
      labEqRateTable.notes = 'note';
      labEqRateTable.multiplier = 1;

      expect(labEqRateTable.labEqRateTableDto.id).toEqual('rate table');
      expect(labEqRateTable.labEqRateTableDto.databaseId).toEqual('db1');
      expect(labEqRateTable.labEqRateTableDto.currency).toEqual('USD');
      expect(labEqRateTable.labEqRateTableDto.notes).toEqual('note');
      expect(labEqRateTable.currency).toEqual('USD');
      expect(labEqRateTable.multiplier).toEqual(1);
    });
  });

  describe('formatFieldValue', () => {
    it('should format value with percent suffix for Percent-type column in Percent mode using P2:Z- format', () => {
      // Arrange
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const rec = recs[0];
      // userRateColumns[1] is urc2 (Percent type); rec.memberUserRates[1].value = 100
      labEqRateTableViewRecManager.showCustomColumnType = ShowCustomColumnType.Percent;

      // Act
      const result = labEqRateTableViewRecManager.fieldValueFormatter(
        rec,
        100,
        'memberUserRates[1].value',
        DataType.Number,
        'P2:Z-',
        undefined
      );

      // Assert
      expect(result).toContain('%');
      expect(result.endsWith('%')).toBe(true);
    });

    it('should format the computed amount as C2 for Percent-type column in Amount mode', () => {
      // Arrange
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const rec = recs[0];
      // userRateColumns[1] is urc2 (Percent type); rec.memberUserRates[1].amount = 20
      labEqRateTableViewRecManager.showCustomColumnType = ShowCustomColumnType.Amount;

      // Act
      const result = labEqRateTableViewRecManager.fieldValueFormatter(
        rec,
        100,
        'memberUserRates[1].value',
        DataType.Number,
        'N2',
        undefined
      );

      // Assert
      expect(result).toMatch(/^\$?\d/);
      expect(result.endsWith('%')).toBe(false);
    });

    it('should use default format string for non-Percent-type columns', () => {
      // Arrange
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const rec = recs[0];
      // userRateColumns[0] is urc1 (Amount type); falls through to default FormatValue.format

      // Act
      const result = labEqRateTableViewRecManager.fieldValueFormatter(
        rec,
        10,
        'memberUserRates[0].amount',
        DataType.Number,
        'C2',
        undefined
      );

      // Assert
      expect(result).toBeDefined();
      expect(result.endsWith('%')).toBe(false);
    });

    it('should return empty string when value is undefined for Percent-type column in Percent mode', () => {
      // Arrange
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const rec = recs[0];
      labEqRateTableViewRecManager.showCustomColumnType = ShowCustomColumnType.Percent;
      // P2:Z- format blanks zero values natively

      // Act
      const result = labEqRateTableViewRecManager.fieldValueFormatter(
        rec,
        undefined,
        'memberUserRates[1].value',
        DataType.Number,
        'P2:Z-',
        undefined
      );

      // Assert
      expect(result).toBe('');
    });
  });

  describe('doCalculationForRateTableMembers', () => {
    it('should update memberUserRates amounts and reset Amount-type rates when calculating for rate table members', () => {
      const trade1: LabEqTradeDto = { id: 't123', code: 'CARP', name: 'Carpenter' } as LabEqTradeDto;
      let memberRow = new LabEqRateTableMemberRow(labEqRateTable.memberRows[0].memberDto, trade1);
      memberRow.labEqRateTable = labEqRateTable;
      const recs = labEqRateTableViewRecManager.getViewRecs() as LabEqRateTableMemberRow[];
      const item = recs[0];
      item.doCalculationForRateTableMembers([memberRow]);
      expect(item.memberDto.memberUserRates[0].amount).toBe(0);
      expect(item.memberDto.memberUserRates[0].value).toBe(0);
      expect(item.memberDto.memberUserRates[1].amount).toBe(20);
      expect(item.memberDto.memberUserRates[1].value).toBe(100);
    });
  });
});
