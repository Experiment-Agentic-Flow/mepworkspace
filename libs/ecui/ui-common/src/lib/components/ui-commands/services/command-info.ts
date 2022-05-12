import { Injectable } from '@angular/core'

@Injectable({ providedIn: "root" })
export class CommandInfo {
    entries: CommandInfoEntry[] = [];

    private findEntry(commandName: string): CommandInfoEntry | undefined {
        return this.entries.find((v) => v.commandName === commandName);
    }

    getMenuLabel(commandName: string): string {
        const command = this.findEntry(commandName);

        if (command)
            return command.menuLabel;

        return "";
    }

    getButtonLabel(commandName: string): string {
        const command = this.findEntry(commandName);
        if (command)
            return command.buttonLabel;

        return "";
    }

    getTooltip(commandName: string): string {
        const command = this.findEntry(commandName);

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

