import { KeyboardEventKey } from '../common/keyboard';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../snackbar/snackbar-entry';
import { SnackbarService } from '../snackbar/snackbar.service';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@jsverse/transloco";
import { FindCommandNames } from "./find-commandnames";

export class FindState {

  // replaceable callbacks to drive finding
  getRowCount: () => number;
  getColumnCount: () => number;
  isRowVisible: (rowIndex: number) => boolean;
  isColumnVisible: (rowIndex: number) => boolean;

  // this can return undefined meaning there is no initial "selection", so start searching "before" the first "cell" (or after the last cell for FindPrevious)
  getFindStartAt: () => { rowIndex: number, columnIndex: number } | undefined;
  getCellTextAt: (rowIndex: number, columnIndex: number) => string;

  textWasFound: (rowIndex: number, columnIndex: number) => void;
  wrappedAround: () => void;
  noMatchesFound: () => void;

  // this has default behaviour that is most likely what anyone needs, but all the above callbacks would need assignment for each situation
  executeCommand: (cmdName: string) => void;

  findTextInputEscaped: () => void;

  findLogic: TextInputLogic = new TextInputLogic();
  matchCase: boolean = false;
  matchWholeWord: boolean = false;
  findIsExpanded: boolean = false;

  toggleToolbarItem: FindToolbarItem;

  toolbarItems: FindToolbarItem[];

  textInputPlaceHolder: string = "";
  private snackbarNotFound: string = "Not Found";
  private snackbarWrapAround: string = "Wrapped Around";

  // pass in optional snackbarService if you want snackbars
  constructor(public translation: TranslocoService, public snackbarService?: SnackbarService) {

    // default behaviors, you need to replace with your needed functionality, except executeCommand probably will work for you as is
    this.getRowCount = () => {
      return 0
    };
    this.getColumnCount = () => {
      return 0
    };
    this.getFindStartAt = () => {
      return { rowIndex: 0, columnIndex: 0 }
    };
    this.textWasFound = (rowIndex: number, columnIndex: number) => { };
    this.wrappedAround = () => { };//this.showSnackbarWrapAround() };
    this.noMatchesFound = () => {
      this.showSnackbarNotFound()
    };
    this.isRowVisible = (rowIndex: number) => {
      return true;
    };
    this.isColumnVisible = (rowIndex: number) => {
      return true;
    };
    this.getCellTextAt = (rowIndex: number, columnIndex: number) => {
      return "";
    };
    this.executeCommand = (cmdName: string) => {
      this.executeFindCommand(cmdName);
    };
    this.findTextInputEscaped = () => { };

    this.toggleToolbarItem = new FindToolbarItem("find", "search", FindCommandNames.ToggleFind);

    this.toolbarItems = [
      new FindToolbarItem("findNext", "chevron_down", FindCommandNames.FindNext),
      new FindToolbarItem("findPrevious", "chevron_up", FindCommandNames.FindPrevious),
      new FindToolbarItem("matchCase", "matchcase.svg", FindCommandNames.MatchCase, true),
      new FindToolbarItem("matchWholeWord", "matchwholeword.svg", FindCommandNames.MatchWholeWord, true),
    ];

    this.languageChanged();
  }

  public languageChanged() {
    if (this.translation) {
      this.snackbarNotFound = this.translation.translate("commands.snackbars.find.notFound");
      this.snackbarWrapAround = this.translation.translate("commands.snackbars.find.wrapAround");
      this.textInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");
      this.toggleToolbarItem.toolTip = this.translation.translate("commands.labels." + this.toggleToolbarItem.cmdName);
      this.toolbarItems.forEach(ti => ti.toolTip = this.translation.translate("commands.labels." + ti.cmdName));
    }
  }


  public showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType
  ) {
    if (this.snackbarService) {
      this.snackbarService.show("find", messageType, message, SnackbarEntryActionType.None);
    }
  }

  public showSnackbarNotFound() {
    this.showSnackbar(this.snackbarNotFound, SnackbarEntryMessageType.Warning);
  }

  public showSnackbarWrapAround() {
    this.showSnackbar(this.snackbarWrapAround, SnackbarEntryMessageType.Warning);
  }

  isDisabled(cmdName: string): boolean {
    const noRecords = this.getRowCount() === 0 || this.getColumnCount() === 0;

    return noRecords;
  }

  setFocusToTextInput(idPrefix: string) {
    if ( ! this.findIsExpanded) {
      this.findIsExpanded = true;
    } else {
      const find = document.getElementById(idPrefix + "find-text-input");
      if (find) {
        find.focus();
      }
    }
  }

  isPressed(cmdName: string): boolean {
    if (cmdName === FindCommandNames.ToggleFind) {
      return this.findIsExpanded;
    }

    if (cmdName === FindCommandNames.MatchCase) {
      return this.matchCase;
    }

    if (cmdName === FindCommandNames.MatchWholeWord) {
      return this.matchWholeWord;
    }

    return false;
  }

  findTextOnKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        const command = event.shiftKey ? FindCommandNames.FindPrevious : FindCommandNames.FindNext;
        this.executeCommand(command);
        break;
    }
  }

  doFindNext(findThisTextOpt?: string): boolean {
    return this.executeFindCommand(FindCommandNames.FindNext, findThisTextOpt);
  }

  doFindPrevious(findThisTextOpt?: string): boolean {
    return this.executeFindCommand(FindCommandNames.FindPrevious, findThisTextOpt);
  }

  toggleFindIsExpanded() {
    this.executeFindCommand(FindCommandNames.ToggleFind);
  }

  toggleMatchCase() {
    this.executeFindCommand(FindCommandNames.MatchCase);
  }

  toggleMatchWholeWord() {
    this.executeFindCommand(FindCommandNames.MatchWholeWord);
  }

  executeFindCommand(cmdName: string, findThisTextOpt?: string): boolean {
    let result = true;
    switch (cmdName) {
      case FindCommandNames.ToggleFind:
        this.findIsExpanded = ! this.findIsExpanded;
        break;

      case FindCommandNames.MatchCase:
        this.matchCase = ! this.matchCase;
        break;

      case FindCommandNames.MatchWholeWord:
        this.matchWholeWord = ! this.matchWholeWord;
        break;

      case FindCommandNames.FindPrevious: {
        let searchFor = findThisTextOpt ?? this.findLogic.value;
        result = this.findPrevious(searchFor, this.matchCase, this.matchWholeWord);
        break;
      }

      case FindCommandNames.FindNext: {
        let searchFor = findThisTextOpt ?? this.findLogic.value;
        result = this.findNext(searchFor, this.matchCase, this.matchWholeWord);
        break;
      }
    }

    return result;
  }


  private findTextIn(findIn: string, textToFind: string, matchCase: boolean, matchWholeWord: boolean) : boolean {
    return FieldUtils.findTextIn(findIn, textToFind, matchCase, matchWholeWord);
  }

  private findPrevious(textToFind: string, matchCase = false, matchWholeWord = false) : boolean {
    if (this.snackbarService) {
      this.snackbarService.clearEntry();
    }

    if (!textToFind) {
      return false;
    }

    let found = false;
    let wrappedAround = false;
    try {
      if (!matchCase) {
        textToFind = FieldUtils.toLocaleLowerCase(textToFind);
      }

      const sel = this.getFindStartAt();
      const nRows = this.getRowCount();
      const nCols = this.getColumnCount();
      let r = sel ? sel.rowIndex : 0;
      let c = sel ? sel.columnIndex - 1 : 0;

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
              if (this.findTextIn(text, textToFind, matchCase, matchWholeWord)) {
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
        wrappedAround = true;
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
                if (this.findTextIn(text, textToFind, matchCase, matchWholeWord)) {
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
        if (wrappedAround) {
          this.wrappedAround();
        }

        this.textWasFound(r, c);
        //this.setFocusOnCell(r, c);
      } else {
        this.noMatchesFound();
      }

    } catch (ex) {
      found = false;
    }

    return found;
  }

  private findNext(textToFind: string, matchCase = false, matchWholeWord = false): boolean {
    if (this.snackbarService) {
      this.snackbarService.clearEntry();
    }

    if (!textToFind) {
      return false;
    }

    if (!matchCase) {
      textToFind = FieldUtils.toLocaleLowerCase(textToFind);
    }

    let found = false;
    let wrappedAround = false;

    try {
      const sel = this.getFindStartAt();
      const nRows = this.getRowCount();
      const nCols = this.getColumnCount();
      let r = sel ? sel.rowIndex : 0;
      let c = sel ? sel.columnIndex + 1 : 0;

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
              if (this.findTextIn(text, textToFind, matchCase, matchWholeWord)) {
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
        wrappedAround = true;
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
                if (this.findTextIn(text, textToFind, matchCase, matchWholeWord)) {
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
        if (wrappedAround) {
          this.wrappedAround();
        }

        this.textWasFound(r, c);
        //this.setFocusOnCell(r, c);
      } else {
        this.noMatchesFound();
      }
    } catch (ex) {
      found = false;
    }

    return found;
  }
}

export class FindToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = "";
  constructor(public id: string, public icon: string, public cmdName: string, public isSvgIcon = false) {}
}
