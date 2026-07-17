import {
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { LabEqRateTableStatusBar } from './labeqratetable-statusbar';
import { LabEqRateTable, LabEqRateTableMemberRow } from './lab-eq-rate-table';

describe(LabEqRateTableStatusBar.name, () => {
  let labEqStatusbar: LabEqRateTableStatusBar;
  let viewState: ViewState;

  beforeEach(() => {
    jest.resetAllMocks();
    viewState = new ViewState();
    labEqStatusbar = new LabEqRateTableStatusBar(viewState);
  });

  describe('initialization', () => {
    it('should create with two statusbar entries and one entry without item when initialized', () => {
      expect(labEqStatusbar).toBeTruthy();
      expect(labEqStatusbar.statusbarEntries.length).toBe(2);
      expect(labEqStatusbar.statusbarEntriesWithoutItem.length).toBe(1);
    });

    it('should prefix table entry labels with "Table " when showCaptionLabels is false', () => {
      const tableEntry = labEqStatusbar.statusbarEntries.find((e) =>
        e.fieldName.startsWith(labEqStatusbar.prefixLabEqRateTable + '.')
      );
      expect(tableEntry).toBeTruthy();
      expect(tableEntry.label).toMatch(/^Table /);
    });

    it('should prefix member entry labels with "Row " when showCaptionLabels is false', () => {
      const memberEntry = labEqStatusbar.statusbarEntries.find((e) =>
        e.fieldName.startsWith(labEqStatusbar.prefixMember + '.')
      );
      expect(memberEntry).toBeTruthy();
      expect(memberEntry.label).toMatch(/^Row /);
    });

    it('should include only labEqRateTable-prefixed entries in statusbarEntriesWithoutItem', () => {
      labEqStatusbar.statusbarEntriesWithoutItem.forEach((entry) => {
        expect(entry.fieldName.startsWith(labEqStatusbar.prefixLabEqRateTable)).toBe(true);
      });
    });
  });

  describe('isSectionLabel', () => {
    it('should return false when fieldName contains a dot separator', () => {
      const columnInfo = { fieldName: 'labEqRateTable.name' } as ViewColumnInfo;
      expect(labEqStatusbar.isSectionLabel(columnInfo)).toBe(false);
    });

    it('should return true when fieldName has no dot separator', () => {
      const columnInfo = { fieldName: 'name' } as ViewColumnInfo;
      expect(labEqStatusbar.isSectionLabel(columnInfo)).toBe(true);
    });
  });

  describe('statusbarEntryTextGetter', () => {
    it('should return the labEqRateTable field value when column uses labEqRateTable prefix', () => {
      labEqStatusbar.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), '', LabEqType.Labor);
      labEqStatusbar.labEqRateTable.name = 'test';

      const columnInfo = { fieldName: labEqStatusbar.prefixLabEqRateTable + '.name' } as ViewColumnInfo;
      const text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);

      expect(text).toBe('test');
    });

    it('should return empty string when labEqRateTable prefix is used but labEqRateTable is not set', () => {
      const columnInfo = { fieldName: labEqStatusbar.prefixLabEqRateTable + '.name' } as ViewColumnInfo;
      const text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);

      expect(text).toBe('');
    });

    it('should return empty string when member prefix is used but no active view record exists', () => {
      jest.spyOn(viewState, 'getActiveViewRec').mockReturnValue(undefined);

      const columnInfo = { fieldName: labEqStatusbar.prefixMember + '.name' } as ViewColumnInfo;
      const text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);

      expect(text).toBe('');
      expect(viewState.getActiveViewRec).toHaveBeenCalled();
    });

    it('should return member field value when member prefix is used and active view record exists', () => {
      const tradeDto = new LabEqTradeDto();
      tradeDto.name = 'memberName';
      const memberRow = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), tradeDto, false);
      jest.spyOn(viewState, 'getActiveViewRec').mockReturnValue(memberRow as any);

      const columnInfo = { fieldName: labEqStatusbar.prefixMember + '.name' } as ViewColumnInfo;
      const text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);

      expect(text).toBe('memberName');
      expect(viewState.getActiveViewRec).toHaveBeenCalled();
    });

    it('should return empty string when columnInfo fieldName has no dot', () => {
      const columnInfo = { fieldName: 'name' } as ViewColumnInfo;
      const text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);

      expect(text).toBe('');
    });

    it('should return empty string when columnInfo is falsy', () => {
      const text = labEqStatusbar.statusbarEntryTextGetter(null);

      expect(text).toBe('');
    });
  });
});
