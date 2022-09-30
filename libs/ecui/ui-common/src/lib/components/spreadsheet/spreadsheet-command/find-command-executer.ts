import { CommandExecuter, CommandState, FindCommandNames, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";

export class FindCommandExecuter extends CommandExecuter {
    constructor(public findState: FindState, public snackbarService: SnackbarService, public translation: TranslocoService) {
      super("spreadsheetFind", FindCommandNames);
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

        const found = this.findState.findNext(this.findState.findLogic.value, this.findState.findMatchCase, this.findState.findMatchWholeWord);
        this.resultSnackbar(found);

        return found;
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
    
        const found = this.findState.findPrevious(this.findState.findLogic.value, this.findState.findMatchCase, this.findState.findMatchWholeWord);
        this.resultSnackbar(found);

        return found;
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
  }

 export class FindState {

    findTextIn(findIn: string, textToFind: string, findMatchCase: boolean, findMatchWholeWord: boolean) : boolean {
      return FieldUtils.findTextIn(findIn, textToFind, findMatchCase, findMatchWholeWord);
      /*      
        if (!findMatchCase) {
            findIn = FieldUtils.toLocaleLowerCase(findIn);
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
      */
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
      let r = sel.rowIndex;
      let c = sel.colIndex - 1;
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
    
              if (r == sel.rowIndex && c == sel.colIndex) {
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
      let r = sel.rowIndex;
      let c = sel.colIndex + 1;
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
      
              if (r == sel.rowIndex && c == sel.colIndex) {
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
  
    getRowCount: () => number;
    getColumnCount: () => number;
    getFindStartAt: () => { rowIndex: number, colIndex: number };
    textWasFoundAt: (rowIndex: number, colIndex: number) => void;
    isRowVisible: (rowIndex: number) => boolean;
    isColumnVisible: (rowIndex: number) => boolean;
    getCellTextAt: (rowIndex: number, colIndex: number) => string;
    
    executeCommand: (cmdName: string) => void;
    findTextEscaped: () => void;
  
    findLogic: TextInputLogic = new TextInputLogic();
    findMatchCase: boolean = false;
    findMatchWholeWord: boolean = false;
    findIsExpanded: boolean = false;

    constructor(viewState?: ViewState) {
      this.getRowCount = () => { return 0 };
      this.getColumnCount = () => { return 0 };
      this.getFindStartAt = () => { return { rowIndex: 0, colIndex: 0 }};
      this.textWasFoundAt = (rowIndex: number, colIndex: number) => { };
      this.isRowVisible = (rowIndex: number) => { return true; };
      this.isColumnVisible = (rowIndex: number) => { return true; };
      this.getCellTextAt = (rowIndex: number, colIndex: number) => { return ""; };
      this.executeCommand = (cmdName: string) => { this.executeFindCommand(cmdName); };
      this.findTextEscaped = () => { };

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

    findTextOnKeyUp(event: KeyboardEvent) {
      switch (event.key) {
        case "F3":
        case "Enter":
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
 
    loadFromViewState(viewState: ViewState) {
        const findState = this;
        findState.getRowCount = () => { return viewState.getRowCount(); };
        findState.getColumnCount = () => { return viewState.columns.length; };
        findState.getFindStartAt = () => {
            const range = viewState.getSelection().range;
            const sel: {rowIndex: number, colIndex: number} = {rowIndex: 0, colIndex: 0};
            if (range) {
                sel.rowIndex = range.row1;
                sel.colIndex = range.column1;
            }
        
            return sel;
          }

        findState.textWasFoundAt = (rowIndex: number, colIndex: number) => {
            viewState.setSelectionToCell(rowIndex, colIndex);
        }
    
    
        findState.isRowVisible = (rowIndex: number) => {
            const viewRow = viewState.getRowAtIndex(rowIndex);
            return viewRow != undefined && viewRow.isVisible;
        }
    
        findState.isColumnVisible = (colIndex: number) => {
            const ci = viewState.columns[colIndex];
            return ! (ci && ci.hidden);
        }

        findState.getCellTextAt = (rowIndex: number, colIndex: number) => {
            let text = "";
            const ci = viewState.columns[colIndex];
            const viewRow = viewState.getRowAtIndex(rowIndex);
        
            text = viewState.getFormattedGridText(viewRow, ci);
        
            return text;
        }
    }
}