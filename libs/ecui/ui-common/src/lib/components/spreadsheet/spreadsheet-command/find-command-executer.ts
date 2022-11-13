import { CommandExecuter, CommandState, FindState, FindCommandNames, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from "@ngneat/transloco";

export class FindCommandExecuter extends CommandExecuter {
    constructor(public findState: FindState) {//}, public snackbarService: SnackbarService) {//}, public translation: TranslocoService) {
      super("find", FindCommandNames);
    }

    queryToggleFind(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state) {
          state.isDisabled = ! allow;
          state.isChecked = this.findState.findIsExpanded;
        }
  
        return allow;
    }
   
    executeToggleFind(arg?: any): boolean {
        if (! this.queryToggleFind(undefined)) {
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
        if (! this.queryFindNext(undefined)) {
            return false;
        }

        // open the find panel if it is closed
        this.findState.findIsExpanded = true;

        const found = this.findState.doFindNext();
        //this.resultSnackbar(found);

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
        if (! this.queryFindPrevious(undefined)) {
            return false;
        }

        // open the find panel if it is closed
        this.findState.findIsExpanded = true;
    
        const found = this.findState.doFindPrevious();
        //this.resultSnackbar(found);

        return found;
    }


    queryMatchCase(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
            state.isChecked = this.findState.matchCase;
        }
    
        return allow;
    }
  
    executeMatchCase(arg?: any): boolean {
        if (! this.queryMatchCase(undefined)) {
            return false;
        }

        this.findState.matchCase = ! this.findState.matchCase;

        return true;
    }

    queryMatchWholeWord(state: CommandState | undefined, arg?: any): boolean {
        const allow = true;
        if (state) {
            state.isDisabled = ! allow;
            state.isHidden = ! this.findState.findIsExpanded;
            state.isChecked = this.findState.matchWholeWord;
        }
    
        return allow;
    }

    executeMatchWholeWord(arg?: any): boolean {
      if (! this.queryMatchWholeWord(undefined)) {
          return false;
      }

      this.findState.matchWholeWord = ! this.findState.matchWholeWord;

      return true;
    }
    /*
    resultSnackbar(found: boolean) {
        if ( ! this.snackbarService)
            return;

        if (found) {
            // in case the snackbar is still up from a previous failed find
            this.snackbarService.clearEntry();
        } else {
            let message = "";
            if (this.translation)
                message = this.translation.translate<string>("commands.snackbars.find.notFound");
            
            this.snackbarService.show("find", SnackbarEntryMessageType.Warning, message, SnackbarEntryActionType.None);
        }
    }
    */
  }
