import { KeyboardEventKey, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { FindCommandNames } from "./find-commandnames";

export class FindState {

  // replaceable callbacks to drive finding
  getRowCount: () => number;
  getColumnCount: () => number;
  
  // this can return undefined meaning there is no initial "selection", so start searching "before" the first "cell" (or after the last cell for FindPrevious)
  getFindStartAt: () => { rowIndex: number, columnIndex: number } | undefined;
  
  textWasFoundAt: (rowIndex: number, columnIndex: number) => void;
  isRowVisible: (rowIndex: number) => boolean;
  isColumnVisible: (rowIndex: number) => boolean;
  getCellTextAt: (rowIndex: number, columnIndex: number) => string;
  
  // this has default behaviour that is most likely what anyone needs, but all the previous callback would need assignment for each situation
  executeCommand: (cmdName: string) => void;

  findTextEscaped: () => void;

  findLogic: TextInputLogic = new TextInputLogic();
  findMatchCase: boolean = false;
  findMatchWholeWord: boolean = false;
  findIsExpanded: boolean = false;

  constructor() {
    this.getRowCount = () => { return 0 };
    this.getColumnCount = () => { return 0 };
    this.getFindStartAt = () => { return { rowIndex: 0, columnIndex: 0 }};
    this.textWasFoundAt = (rowIndex: number, columnIndex: number) => { };
    this.isRowVisible = (rowIndex: number) => { return true; };
    this.isColumnVisible = (rowIndex: number) => { return true; };
    this.getCellTextAt = (rowIndex: number, columnIndex: number) => { return ""; };
    this.executeCommand = (cmdName: string) => { this.executeFindCommand(cmdName); };
    this.findTextEscaped = () => { };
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

  findTextOnKeyUp(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        if (event.shiftKey)
          this.executeCommand(FindCommandNames.FindPrevious);
        else
          this.executeCommand(FindCommandNames.FindNext);
        break;
      }
  }

  executeFindCommand(cmdName: string) {
    switch (cmdName) {
        case FindCommandNames.Find:
            this.findIsExpanded = ! this.findIsExpanded;
            break;

        case FindCommandNames.FindMatchCase:
            this.findMatchCase = ! this.findMatchCase;
            break;

        case FindCommandNames.FindMatchWholeWord:
            this.findMatchWholeWord = ! this.findMatchWholeWord;
            break;
  
        case FindCommandNames.FindPrevious: {
            let searchFor = this.findLogic.value;
            this.findPrevious(searchFor, this.findMatchCase, this.findMatchWholeWord);
            break;
            }

        case FindCommandNames.FindNext: {
            let searchFor = this.findLogic.value;
            this.findNext(searchFor, this.findMatchCase, this.findMatchWholeWord);
            break;
            }
      }
    }
 

  findTextIn(findIn: string, textToFind: string, findMatchCase: boolean, findMatchWholeWord: boolean) : boolean {
    return FieldUtils.findTextIn(findIn, textToFind, findMatchCase, findMatchWholeWord);
  }
  
  findPrevious(textToFind: string, findMatchCase = false, findMatchWholeWord = false) : boolean {
    // this.findState.findIsExpanded = true;

    // let textToFind = this.findState.findLogic.value;
    if (!textToFind)
      return;

    //if (!this.findState.findMatchCase)
    if (!findMatchCase)
      textToFind = FieldUtils.toLocaleLowerCase(textToFind);

    const sel = this.getFindStartAt();
    const nRows = this.getRowCount();
    const nCols = this.getColumnCount();
    let r = sel ? sel.rowIndex : 0;
    let c = sel ? sel.columnIndex - 1 : 0;
    let found = false;

    // search from selection to top left cell
    while (r >= 0) {
      if (!this.isRowVisible(r)) {
        --r;
        c = nCols - 1;
        continue;
      }

      while (c >= 0) {
        //let value = this.spreadsheet?.flexGrid?.getCellData(r, c, true);  //this doesn't work at all
        //const cell = this.spreadsheet?.flexGrid?.cells?.getCellElement(r, c);  //this doesn't work for cells that are scrolled off the screen
        // if (cell) {
        //   const value = cell.innerText;
        if (this.isColumnVisible(c)) {
          const text = this.getCellTextAt(r, c);
          if (text) {
            if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
              found = true;
              break;
            }
          }
        }
        --c;
      }

      if (found) {
        break;
      }

      --r;
      c = nCols - 1;
    }

    if (! found) {
      //search from bottom up to selection
      r = nRows - 1;
      c = nCols - 1;
      let done = false;

      while (r >= sel.rowIndex) {
        if (!this.isRowVisible(r)) {
          --r;
          c = nCols - 1;
          continue;
        }

        while (c >= 0) {
          if (this.isColumnVisible(c)) {
            const text = this.getCellTextAt(r, c);
            if (text) {
              if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
                found = true;
                break;
              }
            }
  
            if (r == sel.rowIndex && c == sel.columnIndex) {
              done = true;
              break;
            }
          }
          --c;
        }
  
        if (found || done) {
          break;
        }
  
        --r;
        c = nCols - 1;
      }
    }

    if (found) {
      this.textWasFoundAt(r, c);
      //this.setFocusOnCell(r, c);
    }

    return found;
  }

  findNext(textToFind: string, findMatchCase = false, findMatchWholeWord = false): boolean {
    // this.findState.findIsExpanded = true;
    
    // let textToFind = this.findState.findLogic.value;
    if (!textToFind)
      return false;

    //if (!this.findState.findMatchCase)
    if (!findMatchCase)
      textToFind = FieldUtils.toLocaleLowerCase(textToFind);

    const sel = this.getFindStartAt();
    const nRows = this.getRowCount();
    const nCols = this.getColumnCount();
    let r = sel ? sel.rowIndex : 0;
    let c = sel ? sel.columnIndex + 1 : 0;
    let found = false;

    // search from selection to bottom right cell
    while (r < nRows) {
      if (!this.isRowVisible(r)) {
        ++r;
        c = 0;
        continue;
      }

      while (c < nCols) {
        if (this.isColumnVisible(c)) {

          const text = this.getCellTextAt(r, c);
          if (text) {
            if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
              found = true;
              break;
            }
          }
        }
        ++c;
      }

      if (found) {
        break;
      }

      ++r;
      c = 0;
    }

    if (! found) {
      //search from top down to selection
      r = 0;
      c = 0;
      let done = false;

      while (r <= sel.rowIndex) {
        if (!this.isRowVisible(r)) {
          ++r;
          c = 0;
          continue;
        }
  
        while (c < nCols) {
          if (this.isColumnVisible(c)) {
            const text = this.getCellTextAt(r, c);
            if (text) {
              if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
                found = true;
                break;
              }
            }
    
            if (r == sel.rowIndex && c == sel.columnIndex) {
              done = true;
              break;
            }
          }
          ++c;
        }
  
        if (found || done) {
          break;
        }
  
        ++r;
        c = 0;
      }
    }

    if (found) {
      this.textWasFoundAt(r, c);
      //this.setFocusOnCell(r, c);
    }

    return found;
  }

}