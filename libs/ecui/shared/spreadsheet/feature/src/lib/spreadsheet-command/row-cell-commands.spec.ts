import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandState, GroupMode, SelectionCellRange, ViewColumnInfo, ViewGroupRow, ViewInfo, ViewInfoKeys, ViewRow, ViewSelection, ViewSortInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { RowCellCommands } from './row-cell-commands';

describe('RowCellCommands', () => {
  let subject: RowCellCommands;
  let viewState: ViewState;

  beforeEach(() => {
    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('','', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('','', DataType.Boolean);
    subject = new RowCellCommands(viewState, undefined, undefined, undefined, undefined);
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('doExecuteRefresh', () => {
    it('should doExecuteRefresh', () => {
      const selection = new ViewSelection();
      const spy = jest.spyOn(subject.viewState, "refreshGrid");
      jest.spyOn(subject.viewState, "getSelection").mockReturnValue(selection);

      selection.ranges = [SelectionCellRange.createRowSelection(0,0)];
      subject.doExecuteRefresh();
      expect(spy).toHaveBeenCalledTimes(1);

      selection.ranges = [SelectionCellRange.createColumnSelection(0,0)];
      subject.doExecuteRefresh();
      expect(spy).toHaveBeenCalledTimes(2);

      selection.ranges = [SelectionCellRange.createCellSelection(0,0)];
      subject.doExecuteRefresh();
      expect(spy).toHaveBeenCalledTimes(3);
    });
  });

  describe('doQueryExpandCollapseAllRows', () => {
    it('should doQueryExpandCollapseAllRows', () => {
      const sort = new ViewSortInfo("1", "2", "3", DataType.String, GroupMode.HeadTotals);
      const commandState = new CommandState()
      const viewInfo = new ViewInfo()

      jest.spyOn(subject.viewState, "getViewInfo").mockReturnValue(viewInfo);

      let result = subject.doQueryExpandCollapseAllRows(false, commandState);
      expect(result).toBe(false);

      viewInfo.key = ViewInfoKeys.Takeoff;
      result = subject.doQueryExpandCollapseAllRows(false, commandState);
      expect(result).toBe(true);

      viewInfo.key = "";
      viewState.sorts = [sort];
      result = subject.doQueryExpandCollapseAllRows(false, commandState);
      expect(result).toBe(true);
    });
  });

  describe('doExecuteExpandCollapseAllRows', () => {
    it('should doExecuteExpandCollapseAllRows', () => {
      const grouprow = new ViewGroupRow({id: "1"});
      // const x = spyOnProperty(grouprow, "isCollapsed", "get")
      const rows : ViewRow[] = [grouprow, new ViewRow({id: "2"})]
      jest.spyOn(subject.viewState, "getRowCount").mockReturnValue(rows.length);
      jest.spyOn(subject.viewState, "getRowAtIndex").mockImplementation((index) => {
        return rows[index];
      });

      grouprow.isCollapsed = false;
      subject.doExecuteExpandCollapseAllRows(true);
      expect(grouprow.isCollapsed).toBe(false);

      grouprow.isCollapsed = true;
      subject.doExecuteExpandCollapseAllRows(false);
      expect(grouprow.isCollapsed).toBe(false);
    });
  });
});
