import { CommandExecuter, CommandState, FindState, FindCommandNames, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";

export class FindCommandExecuter extends CommandExecuter {
    constructor(public findState: FindState, public snackbarService: SnackbarService, public translation: TranslocoService) {
      super("find", FindCommandNames);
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
