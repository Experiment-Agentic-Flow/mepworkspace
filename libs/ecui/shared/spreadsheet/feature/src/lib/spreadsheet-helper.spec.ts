import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { GridPanel, Column } from '@mescius/wijmo.grid';
import { SpreadsheetHelper } from './spreadsheet-helper';
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { CssStyleOverride } from '@hcworkspace/ecui/ui-common';
import { GridCellType, ViewRow } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetComponent } from './spreadsheet.component';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { ViewTableRowsChangedReason } from '@hcworkspace/ecui/ui-common';
import { ViewRecGroupType } from '@hcworkspace/ecui/ui-common';

describe('SpreadsheetHelper', () => {
  let spreadsheetHelper: SpreadsheetHelper;
  let spreadsheet: SpreadsheetComponent;
  let viewState: ViewState;
  let column: ViewColumnInfo;
  let panel: GridPanel;

  beforeEach(() => {
    jest.resetAllMocks();

    column = new ViewColumnInfo('name', 'Name', DataType.String, 10, 'left');
    viewState = new ViewState();
    viewState.viewRecManager.getViewRecs = () => {
      return [{ id: '1', name: 'hello' }];
    };
    spreadsheet = { viewState: viewState, gridColumns: [column] } as unknown as SpreadsheetComponent;
    panel = { columns: [{ renderSize: 10 } as Column], cellType: GridCellType.Cell } as GridPanel;

    spreadsheetHelper = new SpreadsheetHelper(spreadsheet);
  });

  describe('isSeparatorRow', () => {
    it('should return false when viewRow has no separator groupType', () => {
      expect(spreadsheetHelper.isSeparatorRow(new ViewRow({}))).toBe(false);
    });

    it('should return true when viewRow dataItem has Separator groupType', () => {
      const separatorRow = new ViewRow({ groupType: ViewRecGroupType.Separator });
      expect(spreadsheetHelper.isSeparatorRow(separatorRow)).toBe(true);
    });

    it('should return false when viewRow is undefined', () => {
      expect(spreadsheetHelper.isSeparatorRow(undefined)).toBe(false);
    });
  });

  describe('renderStyles', () => {
    it('should return a style tag containing CSS class definitions when styles are provided', () => {
      const styleName = spreadsheetHelper.styleNameTemplate + '0';
      const styles: { [name: string]: CssStyleOverride } = {};
      styles[styleName] = { color: 'red' } as CssStyleOverride;

      const stylesTag = spreadsheetHelper.renderStyles(styles);

      expect(stylesTag).toContain('<style>');
      expect(stylesTag).toContain('</style>');
      expect(stylesTag).toContain(styleName);
      expect(stylesTag).toContain('color: red');
    });

    it('should return an empty style block when no styles are provided', () => {
      const stylesTag = spreadsheetHelper.renderStyles({});

      expect(stylesTag).toContain('<style>');
      expect(stylesTag).toContain('</style>');
      expect(stylesTag).not.toContain('{');
    });
  });

  describe('findOrAddStyleName', () => {
    it('should assign unique style names when new styles are added and reuse existing name when same style is found', () => {
      spreadsheetHelper.initForDoc();

      const styleName0 = spreadsheetHelper.styleNameTemplate + '0';
      const styleName1 = spreadsheetHelper.styleNameTemplate + '1';
      const style0 = { color: 'red' } as CssStyleOverride;
      const style1 = { color: 'green' } as CssStyleOverride;

      expect(spreadsheetHelper.findOrAddStyleName(style0)).toBe(styleName0);
      expect(spreadsheetHelper.findOrAddStyleName(style1)).toBe(styleName1);
      expect(spreadsheetHelper.findOrAddStyleName(style0)).toBe(styleName0);
      expect(spreadsheetHelper.styleNameTemplateIndex).toBe(2);
      expect(Object.keys(spreadsheetHelper.rowStylesByStyleName)).toHaveLength(2);
    });
  });

  describe('renderRow', () => {
    beforeEach(() => {
      viewState.gridDataHasChanged();
      viewState.viewTableRowsChangedSync(ViewTableRowsChangedReason.refreshSynchronous);
      spreadsheetHelper.initForDoc();
    });

    it('should render a row with cell content when a valid viewRow is provided', () => {
      const viewRow = spreadsheet.viewState.viewTable.getRowByIndex(0);

      const result = spreadsheetHelper.renderRow(panel, viewRow);

      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      expect(result).toContain('>hello</td>');
      expect(result).toContain('<td');
    });

    it('should render an empty cell when viewRow is undefined', () => {
      const result = spreadsheetHelper.renderRow(panel, undefined);

      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      expect(result).toContain('></td>');
    });

    it('should render empty cell content when footer row flag is true', () => {
      const viewRow = spreadsheet.viewState.viewTable.getRowByIndex(0);

      const result = spreadsheetHelper.renderRow(panel, viewRow, true);

      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      expect(result).toContain('></td>');
    });

    it('should render empty cell with blank row padding when viewRow is a separator row', () => {
      const separatorViewRow = new ViewRow({ groupType: ViewRecGroupType.Separator });

      const result = spreadsheetHelper.renderRow(panel, separatorViewRow);

      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      expect(result).toContain('></td>');
    });
  });

  describe('renderHeader', () => {
    it('should render a header row with column label when header panel is provided', () => {
      viewState.gridDataHasChanged();
      viewState.viewTableRowsChangedSync(ViewTableRowsChangedReason.refreshSynchronous);
      spreadsheetHelper.initForDoc();

      const result = spreadsheetHelper.renderHeader(panel);

      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      expect(result).toContain('>Name</th>');
      expect(result).toContain('<th');
      expect(result).toContain(`width:10px`);
    });
  });

  describe('general', () => {
    it('call main functions minimally', () => {
      // COVERAGE_ONLY
      spreadsheetHelper.print('hello');
      spreadsheetHelper.export('goodbye');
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
