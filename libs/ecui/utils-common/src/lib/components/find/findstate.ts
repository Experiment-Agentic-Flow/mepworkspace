import { FindCommandNames, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";

export class FindState {
  getRowCount: () => number;
  getColumnCount: () => number;
  getFindStartAt: () => { row: number, col: number };
  textWasFoundAt: (row: number, col: number) => void;
  isRowVisible: (row: number) => boolean;
  isColumnVisible: (row: number) => boolean;
  getCellTextAt: (row: number, col: number) => string;

  findLogic: TextInputLogic = new TextInputLogic();
  findMatchCase: boolean = false;
  findMatchWholeWord: boolean = false;
  findIsExpanded: boolean = false;

  constructor(viewState?: ViewState) {
    this.getRowCount = () => { return 0 };
    this.getColumnCount = () => { return 0 };
    this.getFindStartAt = () => { return { row: 0, col: 0 }};
    this.textWasFoundAt = (row: number, col: number) => { };
    this.isRowVisible = (row: number) => { return true; };
    this.isColumnVisible = (col: number) => { return true; };
    this.getCellTextAt = (row: number, col: number) => { return ""; };

    if (viewState)
      this.loadFromViewState(viewState);

  }


  isDisabled(cmdName: string): boolean {
      return false;
  }

  isPressed(cmdName: string): boolean {
      if (cmdName === FindCommandNames.Find)
          return this.findIsExpanded;

      if (cmdName === FindCommandNames.FindMatchCase)
          return this.findMatchCase;

      if (cmdName === FindCommandNames.FindMatchWholeWord)
          return this.findMatchWholeWord;

      return false;
  }

  loadFromViewState(viewState: ViewState) {
      const findState = this;
      findState.getRowCount = () => { return viewState.getRowCount(); };
      findState.getColumnCount = () => { return viewState.columns.length; };
      findState.getFindStartAt = () => {
          const range = viewState.getSelection().range;
          const sel: {row: number, col: number} = {row: 0, col: 0};
          if (range) {
              sel.row = range.row1;
              sel.col = range.column1;
          }
      
          return sel;
        }

      findState.textWasFoundAt = (row: number, col: number) => {
          viewState.setSelectionToCell(row, col);
      }
  
  
      findState.isRowVisible = (row: number) => {
          const viewRow = viewState.getRowAtIndex(row);
          return viewRow != undefined && viewRow.isVisible;
      }
  
      findState.isColumnVisible = (colIndex: number) => {
          const ci = viewState.columns[colIndex];
          return ! ci.hidden;
      }

      findState.getCellTextAt = (row: number, col: number) => {
          let text = "";
          const ci = viewState.columns[col];
          const viewRow = viewState.getRowAtIndex(row);
      
          text = viewState.getFormattedGridText(viewRow, ci);
      
          return text;
      }
  }
}