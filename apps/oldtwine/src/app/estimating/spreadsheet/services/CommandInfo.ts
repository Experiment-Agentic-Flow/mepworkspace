import { Injectable } from '@angular/core'
import { SpreadsheetCommandNames } from "../services/SpreadsheetCommandExecuter"
import { EstimateCommandNames } from "../services/EstimateCommandExecuter"
import { LocalizationManager } from "../../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Injectable({ providedIn: "root" })
export class CommandInfo {
    private _entries: CommandInfoEntry[];

    // NOTE: Caller must call this to set up the entries which gets TypeScript strings from a template
    createEntries() {
        this._entries = [
            {
                commandName: SpreadsheetCommandNames.InsertColumnRight,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_InsertColumnRight"),
                buttonLabel: LocalizationManager.getElementText("Generic_InsertRight"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.InsertColumnLeft,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_InsertColumnLeft"),
                buttonLabel: LocalizationManager.getElementText("Generic_InsertLeft"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.HideColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_HideColumn"),
                buttonLabel: LocalizationManager.getElementText("Generic_Hide"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideColumnRight,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideColumnRight"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_UnhideRight"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideColumnLeft,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideColumnLeft"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_UnhideLeft"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideSelectedColumns,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideSelectedColumns"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Unhide"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.RemoveColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_RemoveColumn"),
                buttonLabel: LocalizationManager.getElementText("Generic_Remove"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.DeleteRow,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_DeleteRow"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Delete"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.SetFrozenColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_SetFrozenColumn"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Frozen"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.IncrementCell,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_IncrementCell"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_PpCell"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.DecrementCell,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_DecrementCell"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_MmCell"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.CopySelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_CopySelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Copy"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.PasteSelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_PasteSelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Paste"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.CutSelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_CutSelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Cut"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.AddNewItem,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_AddNewItem"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Add"),
                tooltip: ""
            },
            //{ commandName: EstimateCommandNames.NewItem, menuLabel: "Create New Item", buttonLabel: "New Item", tooltip: "" },
            {
                commandName: EstimateCommandNames.LoadMockEstimate,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_LoadMockEstimate"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Mock"),
                tooltip: ""
            },
            //{ commandName: EstimateCommandNames.SendWholeEstimateToDatabase, menuLabel: "Upload Estimate To Database", buttonLabel: "Upload Db", tooltip: "" },
        ];
    }

    private findEntry(commandName: string): CommandInfoEntry | undefined {
        return this._entries.find((v) => v.commandName === commandName);
    }

    getMenuLabel(commandName: string): string {
        let command = this.findEntry(commandName);

        if (command)
            return command.menuLabel;

        return "";
    }

    getButtonLabel(commandName: string): string {
        let command = this.findEntry(commandName);
        if (command)
            return command.buttonLabel;

        return "";
    }

    getTooltip(commandName: string): string {
        let command = this.findEntry(commandName);

        if (command)
            return command.tooltip;

        return "";
    }
}

class CommandInfoEntry {
    commandName: string;
    menuLabel: string;
    buttonLabel: string;
    tooltip: string;
}

