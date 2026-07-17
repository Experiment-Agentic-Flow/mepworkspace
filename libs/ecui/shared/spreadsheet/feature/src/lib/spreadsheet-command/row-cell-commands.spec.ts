import { DataType } from '@hcworkspace/ecui/utils-common-model';
import {
  CommandState,
  GroupMode,
  SelectionCellRange,
  ViewColumnInfo,
  ViewGroupRow,
  ViewInfo,
  ViewInfoKeys,
  ViewRow,
  ViewSelection,
  ViewSortInfo,
  ViewState,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import { RowCellCommands } from './row-cell-commands';

describe('RowCellCommands', () => {
  let subject: RowCellCommands;
  let viewState: ViewState;

  beforeEach(() => {
    jest.resetAllMocks();
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
    subject = new RowCellCommands(viewState, undefined, undefined, undefined, undefined);
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('doExecuteRefresh', () => {
    it('should call refreshGrid with refresh reason and return true when selection is a row selection', () => {
      const selection = new ViewSelection();
      const refreshSpy = jest.spyOn(subject.viewState, 'refreshGrid');
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      selection.ranges = [SelectionCellRange.createRowSelection(0, 0)];

      const result = subject.doExecuteRefresh();

      expect(refreshSpy).toHaveBeenCalledTimes(1);
      expect(refreshSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh, expect.any(Function));
      expect(result).toBe(true);
    });

    it('should call refreshGrid with refresh reason and return true when selection is a column selection', () => {
      const selection = new ViewSelection();
      const refreshSpy = jest.spyOn(subject.viewState, 'refreshGrid');
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      selection.ranges = [SelectionCellRange.createColumnSelection(0, 0)];

      const result = subject.doExecuteRefresh();

      expect(refreshSpy).toHaveBeenCalledTimes(1);
      expect(refreshSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh, expect.any(Function));
      expect(result).toBe(true);
    });

    it('should call refreshGrid with refresh reason and return true when selection is a cell selection', () => {
      const selection = new ViewSelection();
      const refreshSpy = jest.spyOn(subject.viewState, 'refreshGrid');
      jest.spyOn(subject.viewState, 'getSelection').mockReturnValue(selection);
      selection.ranges = [SelectionCellRange.createCellSelection(0, 0)];

      const result = subject.doExecuteRefresh();

      expect(refreshSpy).toHaveBeenCalledTimes(1);
      expect(refreshSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh, expect.any(Function));
      expect(result).toBe(true);
    });
  });

  describe('doQueryExpandCollapseAllRows', () => {
    it('should return false and hide and disable command when view info key is not Takeoff and no group rows exist', () => {
      const commandState = new CommandState();
      const viewInfo = new ViewInfo();
      jest.spyOn(subject.viewState, 'getViewInfo').mockReturnValue(viewInfo);

      const result = subject.doQueryExpandCollapseAllRows(false, commandState);

      expect(result).toBe(false);
      expect(commandState.isHidden).toBe(true);
      expect(commandState.isDisabled).toBe(true);
    });

    it('should return true and show and enable command when view info key is Takeoff', () => {
      const commandState = new CommandState();
      const viewInfo = new ViewInfo();
      viewInfo.key = ViewInfoKeys.Takeoff;
      jest.spyOn(subject.viewState, 'getViewInfo').mockReturnValue(viewInfo);

      const result = subject.doQueryExpandCollapseAllRows(false, commandState);

      expect(result).toBe(true);
      expect(commandState.isHidden).toBe(false);
      expect(commandState.isDisabled).toBe(false);
    });

    it('should return true and show and enable command when sorts contain group rows', () => {
      const commandState = new CommandState();
      const viewInfo = new ViewInfo();
      const sort = new ViewSortInfo('1', '2', '3', DataType.String, GroupMode.HeadTotals);
      viewInfo.key = '';
      jest.spyOn(subject.viewState, 'getViewInfo').mockReturnValue(viewInfo);
      viewState.sorts = [sort];

      const result = subject.doQueryExpandCollapseAllRows(false, commandState);

      expect(result).toBe(true);
      expect(commandState.isHidden).toBe(false);
      expect(commandState.isDisabled).toBe(false);
    });
  });

  describe('doExecuteExpandCollapseAllRows', () => {
    it('should not expand group row and return true when collapse is true and row is already expanded', () => {
      const grouprow = new ViewGroupRow({ id: '1' });
      const rows: ViewRow[] = [grouprow, new ViewRow({ id: '2' })];
      jest.spyOn(subject.viewState, 'getRowCount').mockReturnValue(rows.length);
      jest.spyOn(subject.viewState, 'getRowAtIndex').mockImplementation((index) => rows[index]);
      grouprow.isCollapsed = false;

      const result = subject.doExecuteExpandCollapseAllRows(true);

      expect(grouprow.isCollapsed).toBe(false);
      expect(result).toBe(true);
    });

    it('should expand group row and return true when collapse is false and row is collapsed', () => {
      const grouprow = new ViewGroupRow({ id: '1' });
      const rows: ViewRow[] = [grouprow, new ViewRow({ id: '2' })];
      jest.spyOn(subject.viewState, 'getRowCount').mockReturnValue(rows.length);
      jest.spyOn(subject.viewState, 'getRowAtIndex').mockImplementation((index) => rows[index]);
      grouprow.isCollapsed = true;

      const result = subject.doExecuteExpandCollapseAllRows(false);

      expect(grouprow.isCollapsed).toBe(false);
      expect(result).toBe(true);
    });
  });
});
