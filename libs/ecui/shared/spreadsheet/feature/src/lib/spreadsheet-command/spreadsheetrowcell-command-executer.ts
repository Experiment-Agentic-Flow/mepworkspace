import { CommandState } from '@hcworkspace/ecui/ui-common';
import { CommandExecuter } from '@hcworkspace/ecui/ui-common';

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
    abstract queryModifyCells(state: CommandState, arg?: any): boolean;
    abstract executeModifyCells(arg?: any): boolean;
    abstract queryCombineLikeItems(state: CommandState, arg?: any): boolean;
    abstract executeCombineLikeItems(arg?: any): boolean;    
    abstract queryRefresh(state: CommandState, arg?: any): boolean;
    abstract executeRefresh(arg?: any): boolean;
  }