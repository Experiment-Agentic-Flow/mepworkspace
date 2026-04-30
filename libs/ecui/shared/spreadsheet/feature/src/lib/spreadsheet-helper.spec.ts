import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { GridPanel, Column } from '@mescius/wijmo.grid';
import { SpreadsheetHelper } from "./spreadsheet-helper";
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { CssStyleOverride } from '@hcworkspace/ecui/ui-common';
import { GridCellType, ViewRow } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetComponent } from "./spreadsheet.component";
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { ViewTableRowsChangedReason } from '@hcworkspace/ecui/ui-common';

describe('SpreadsheetHelper', () => {
  let column = new ViewColumnInfo("name", "Name", DataType.String, 10, "left");
  let viewState = new ViewState()
  viewState.viewRecManager.getViewRecs = () => {
    return [{ id: '1', name: "hello"}]
  };
  let spreadsheet = { viewState: viewState, gridColumns: [column]} as unknown as SpreadsheetComponent;
  let panel = { columns : [ { renderSize: 10} as Column], cellType: GridCellType.Cell} as GridPanel;

  beforeEach(() => {

  });

  describe('isSeparatorRow', () => {
    it('should call isSeparatorRow', () => {
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);

      expect(spreadsheetHelper.isSeparatorRow(new ViewRow({}))).toBe(false);

    });
  });

  describe('renderStyles', () => {
    it('should renderStyles', () => {
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);
      let styleName = spreadsheetHelper.styleNameTemplate + "0";
      let styles = {};
      styles[styleName] = {color: "red"};
      let stylesTag = spreadsheetHelper.renderStyles(styles);
      expect(stylesTag).toContain("<style>");
      expect(stylesTag).toContain(styleName);
      expect(stylesTag).toContain("color: red");
      expect(stylesTag).toContain("</style>");
    });
  });

  describe('findOrAddStyleName', () => {
    it('should findOrAddStyleName', () => {
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);

      spreadsheetHelper.initForDoc();

      let styleName0 = spreadsheetHelper.styleNameTemplate + "0";
      let styleName1 = spreadsheetHelper.styleNameTemplate + "1";
      let style0 = {color: "red"} as CssStyleOverride;
      let style1 = {color: "green"} as CssStyleOverride;
      let styleName = spreadsheetHelper.findOrAddStyleName(style0);
      expect(styleName).toBe(styleName0);
      styleName = spreadsheetHelper.findOrAddStyleName(style1);
      expect(styleName).toBe(styleName1);
      styleName = spreadsheetHelper.findOrAddStyleName(style0);
      expect(styleName).toBe(styleName0);
    });
  });

  describe('renderRow', () => {
    it('should render row', () => {
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);

      viewState.gridDataHasChanged();
      viewState.viewTableRowsChangedSync(ViewTableRowsChangedReason.refreshSynchronous);
      spreadsheetHelper.initForDoc();

      let viewRow = spreadsheet.viewState.viewTable.getRowByIndex(0);
      let result = spreadsheetHelper.renderRow(panel, viewRow);
      expect(result).toContain(">hello</td>"); //hello cell

      // blank row
      result = spreadsheetHelper.renderRow(panel, undefined);
      expect(result).toContain("></td>"); //blank cell

      result = spreadsheetHelper.renderRow(panel, viewRow, true);
      expect(result).toContain("></td>");

    });
  });

  describe('renderHeader', () => {
    it('should render header', () => {
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);

      viewState.gridDataHasChanged();
      viewState.viewTableRowsChangedSync(ViewTableRowsChangedReason.refreshSynchronous);
      spreadsheetHelper.initForDoc();

      let result = spreadsheetHelper.renderHeader(panel);
      expect(result).toContain(">Name</th>"); //column header cell

    });
  });

  describe('general', () => {
    it('call main functions minimally', () => { // COVERAGE_ONLY
      let spreadsheetHelper = new SpreadsheetHelper(spreadsheet);

      spreadsheetHelper.print("hello");
      spreadsheetHelper.export("goodbye");
    });
  });

  // it("should styleTextFromStyle", () => {
  //   let spreadsheetHelper = new SpreadsheetHelper(undefined);
  //   const cssStyle = { fontStyle: "italic", fontWeight: "300"} as CSSStyleDeclaration;
  //   let text = spreadsheetHelper.styleTextFromStyle(cssStyle);
  //   expect(text).toBe("font-style:italic;font-weight:300");
  //   text = spreadsheetHelper.styleTextFromStyle(cssStyle, ["fontWeight"]);
  //   expect(text).toBe("font-style:italic");
  // });

});
