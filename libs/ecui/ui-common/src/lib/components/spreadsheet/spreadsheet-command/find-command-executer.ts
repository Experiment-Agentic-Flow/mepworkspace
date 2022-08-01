import { CommandExecuter, CommandState, FindCommandNames, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { TranslocoService } from "@ngneat/transloco";

export class FindCommandExecuter extends CommandExecuter {
    constructor(public findState: FindState, public viewState: ViewState,  public snackbarService: SnackbarService, public translation: TranslocoService) {
      super("spreadsheetFind", FindCommandNames)
    }
    queryFind(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state)
          state.isDisabled = ! allow;
  
        return allow;
    }
   
    executeFind(arg?: any): boolean {
        if (! this.queryFind(undefined)) {
            return false;
        }

        this.findState.findIsExpanded = ! this.findState.findIsExpanded;

        if (this.findState.findIsExpanded)
        return true;
    }

    queryFindNext(state: CommandState, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
        }

        return allow;
    }
 
    executeFindNext(arg?: any): boolean {
        if (! this.queryFind(undefined)) {
            return false;
        }

        // open the find panel if it is closed
        this.findState.findIsExpanded = true;

        const found = this.findNext(this.findState.findLogic.value, this.findState.findMatchCase, this.findState.findMatchWholeWord);
        this.resultSnackbar(found);

        return true;
    }

    queryFindPrevious(state: CommandState, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
        }
    
        return allow;
    }
  
    executeFindPrevious(arg?: any): boolean {
        if (! this.queryFind(undefined)) {
            return false;
        }

        // open the find panel if it is closed
        this.findState.findIsExpanded = true;
    
        const found = this.findPrevious(this.findState.findLogic.value, this.findState.findMatchCase, this.findState.findMatchWholeWord);
        this.resultSnackbar(found);

        return true;
    }


    queryFindMatchCase(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
        }
    
        return allow;
    }
  
    executeFindMatchCase(arg?: any): boolean {
        if (! this.queryFindMatchCase(undefined)) {
            return false;
        }

        this.findState.findMatchCase = ! this.findState.findMatchCase;

        return true;
    }

    queryFindMatchWholeWord(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
        }
    
        return allow;
    }

    executeFindMatchWholeWord(arg?: any): boolean {
      if (! this.queryFindMatchWholeWord(undefined)) {
          return false;
      }

      this.findState.findMatchWholeWord = ! this.findState.findMatchWholeWord;

      return true;
    }
    
    resultSnackbar(found: boolean) {
        if ( ! this.snackbarService)
            return;

        if (found) {
            // in case the snackbar is still up from a previous failed find
            this.snackbarService.clearEntry();
        } else {
            let message = "";
            if (this.translation)
                message = this.translation.translate<string>("spreadsheet.find.findMessageNothingFound");
            
            this.snackbarService.show("find", SnackbarEntryMessageType.Warning, message, SnackbarEntryActionType.None);
        }
    }

    getRowCount() { 
        return this.viewState.getRowCount();
    }
    
    getColumnCount() { 
        return this.viewState.columns.length;
    }

    getFindStartCell(): {row: number, col: number} {
        const range = this.viewState.getSelection().range;
        const sel: {row: number, col: number} = {row: 0, col: 0};
        if (range) {
            sel.row = range.row1;
            sel.col = range.column1;
        }
    
        return sel;
    }
  
    textWasFoundAt(row: number, col: number) {
        this.viewState.setSelectionToCell(row, col);
    }
  
    // setFocusOnCell(row: number, col: number) {
    //    const cell = this.spreadsheet?.flexGrid?.cells?.getCellElement(row, col);
    //    if (cell) {
    //      cell.focus();
    //    }
    // }
  
    // setFocusOnSelectedCell() {
    //     //const sel = {row: 0, col: 0};
    //     this.viewState.setFocusOnGrid();
    //     //this.getSpreadSelection(sel);
    //     //this.setFocusOnCell(sel.row, sel.col);
    // }
  
    findTextIn(findIn: string, textToFind: string, findMatchCase: boolean, findMatchWholeWord: boolean) : boolean {
        if (!findMatchCase) {
            findIn = findIn.toLowerCase();
        }
    
        // for case-insensitive, textToFind must already have been converted to lower case when passed in (for efficiency)
        const ix = findIn.indexOf(textToFind);
    
        if (!findMatchWholeWord)
            return ix >= 0;
        
        if (ix < 0)
            return false;
    
        //whole word
        const lengthOfFind = textToFind.length;
        const lengthOfFindIn = findIn.length;
        const before = ix === 0 || !findIn[ix-1].isAlphaNumeric();
        const after = ix + lengthOfFind === lengthOfFindIn || !findIn[ix+lengthOfFind].isAlphaNumeric();
        return before && after;
    }
  
    isRowVisible(row: number) : boolean {
        const viewRow = this.viewState.getRowAtIndex(row);
        return viewRow != undefined && viewRow.isVisible;
    }
  
    isColumnVisible(colIndex: number) : boolean {
      const ci = this.viewState.columns[colIndex];
      return ! ci.hidden;
    }

    getCellText(row: number, col: number) : string {
        let text = "";
        const ci = this.viewState.columns[col];
        const viewRow = this.viewState.getRowAtIndex(row);
    
        text = this.viewState.getFormattedGridText(viewRow, ci);
    
        return text;
    }
  
    findPrevious(textToFind: string, findMatchCase = false, findMatchWholeWord = false) : boolean {
      // this.findState.findIsExpanded = true;
  
      // let textToFind = this.findState.findLogic.value;
      if (!textToFind)
        return;
  
      //if (!this.findState.findMatchCase)
      if (!findMatchCase)
        textToFind = textToFind.toLowerCase();
  
      const sel = this.getFindStartCell();
      const nRows = this.getRowCount();
      const nCols = this.getColumnCount();
      let r = sel.row;
      let c = sel.col - 1;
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
            const text = this.getCellText(r, c);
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
  
        while (r >= sel.row) {
          if (!this.isRowVisible(r)) {
            --r;
            c = nCols - 1;
            continue;
          }
  
          while (c >= 0) {
            if (this.isColumnVisible(c)) {
              const text = this.getCellText(r, c);
              if (text) {
                if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
                  found = true;
                  break;
                }
              }
    
              if (r == sel.row && c == sel.col) {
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
        textToFind = textToFind.toLowerCase();
  
      const sel = this.getFindStartCell();
      const nRows = this.getRowCount();
      const nCols = this.getColumnCount();
      let r = sel.row;
      let c = sel.col + 1;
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

            const text = this.getCellText(r, c);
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
  
        while (r <= sel.row) {
          if (!this.isRowVisible(r)) {
            ++r;
            c = 0;
            continue;
          }
    
          while (c < nCols) {
            if (this.isColumnVisible(c)) {
              const text = this.getCellText(r, c);
              if (text) {
                if (this.findTextIn(text, textToFind, findMatchCase, findMatchWholeWord)) {
                  found = true;
                  break;
                }
              }
      
              if (r == sel.row && c == sel.col) {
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


export class FindState {
    findLogic: TextInputLogic = new TextInputLogic();
    findMatchCase: boolean = false;
    findMatchWholeWord: boolean = false;
    findIsExpanded: boolean = false;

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
}