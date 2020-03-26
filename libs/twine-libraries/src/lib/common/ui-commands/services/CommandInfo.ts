import { Injectable } from '@angular/core'

@Injectable({ providedIn: "root" })
export class CommandInfo {
    entries: CommandInfoEntry[] = [];

    private findEntry(commandName: string): CommandInfoEntry | undefined {
        return this.entries.find((v) => v.commandName === commandName);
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

    createEntries() {
        this.entries = [{
            commandName: "estimateItems.InsertColumnLeft",
            menuLabel: "Insert Column Left",
            buttonLabel: "Insert Column Left",
            tooltip: "Insert Column Left"
        },
        {
            commandName: "estimateItems.InsertColumnRight",
            menuLabel: "Insert Column Right",
            buttonLabel: "Insert Column Right",
            tooltip: "Insert Column Right"
        },
        {
            commandName: "estimateItems.HideColumn",
            menuLabel: "Hide Column",
            buttonLabel: "Hide Column",
            tooltip: "Hide Column"
        },
        {
            commandName: "estimateItems.RemoveColumn",
            menuLabel: "Remove Column",
            buttonLabel: "Remove Column",
            tooltip: "Remove Column"
        },
        {
            commandName: "estimateItems.SortColumnAZ",
            menuLabel: "Sort Column A-Z",
            buttonLabel: "Sort Column A-Z",
            tooltip: "Sort Column A-Z"
        },
        {
            commandName: "estimateItems.SortColumnZA",
            menuLabel: "Sort Column Z-A",
            buttonLabel: "Sort Column Z-A",
            tooltip: "Sort Column Z-A"
        },
        {
            commandName: "estimateItems.UnhideColumnLeft",
            menuLabel: "Unhide Column Left",
            buttonLabel: "Unhide Column Left",
            tooltip: "Unhide Column Left"
        },
        {
            commandName: "estimateItems.UnhideColumnRight",
            menuLabel: "Unhide Column Right",
            buttonLabel: "Unhide Column Right",
            tooltip: "Unhide Column Right"
        }];
    }
}

class CommandInfoEntry {
    commandName: string;
    menuLabel: string;
    buttonLabel: string;
    tooltip: string;
}

