import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { CommandExecuter } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-executer";

export abstract class SpreadsheetRowCellCommandExecuter extends CommandExecuter {
    constructor(commandPrefix: string, commandNames: Object) {
        super(commandPrefix, commandNames);
    }

    abstract queryClipboardCut(state: CommandState, arg?: any): boolean;
    abstract executeClipboardCut(arg?: any): boolean;
    abstract queryClipboardCopy(state: CommandState, arg?: any): boolean;
    abstract executeClipboardCopy(arg?: any): boolean;
    abstract queryClipboardPaste(state: CommandState, arg?: any): boolean;
    abstract executeClipboardPaste(arg?: any): boolean;
    abstract queryDelete(state: CommandState, arg?: any): boolean;
    abstract executeDelete(arg?: any): boolean;
    abstract queryClipboardPasteInsert(state: CommandState, arg?: any): boolean;
    abstract executeClipboardPasteInsert(arg?: any): boolean;
    abstract queryFilldown(state: CommandState, arg?: any): boolean;
    abstract executeFilldown(arg?: any): boolean;
    abstract queryRefresh(state: CommandState, arg?: any): boolean;
    abstract executeRefresh(arg?: any): boolean;
    // abstract queryRepriceEstimateItem(state: CommandState, arg?: any): boolean;
    // abstract executeRepriceEstimateItem(arg?: any): boolean;
    // abstract queryRepriceCostLibraryItem(state: CommandState, arg?: any): boolean;
    // abstract executeRepriceCostLibraryItem(arg?: any): boolean;
  }
/*
export abstract class SpreadsheetColumnCommandExecuter extends CommandExecuter {
    constructor(commandPrefix: string, commandNames: Object) {
        super(commandPrefix, commandNames);
    }

    // They might not be abstract if ViewState can be refactored
    abstract queryHideColumn(state: CommandState, arg?: any): boolean;
    abstract executeHideColumn(arg?: any): boolean;
    abstract queryUnhideColumnLeft(state: CommandState, arg?: any): boolean;
    abstract executeUnhideColumnLeft(arg?: any): boolean;
    abstract queryUnhideColumnRight(state: CommandState, arg?: any): boolean;
    abstract executeUnhideColumnRight(arg?: any): boolean;
    abstract queryRemoveColumn(state: CommandState, arg?: any): boolean;
    abstract executeRemoveColumn(arg?: any): boolean;
}
*/
