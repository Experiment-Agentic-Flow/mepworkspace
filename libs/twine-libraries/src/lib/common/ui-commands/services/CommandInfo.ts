import { Injectable } from '@angular/core'
import { TranslocoService } from "@ngneat/transloco";
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Injectable({ providedIn: "root" })
export class CommandInfo {
   private unsubscribe = new Subject<void>();

    constructor(private translation: TranslocoService){
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
            this.createEntries();
          });
      
          this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(() => {
              this.createEntries();
            });
    }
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
            menuLabel: this.translation.translate('estimates.contextMenu.insertColumnLeft'),
            buttonLabel: this.translation.translate('estimates.contextMenu.insertColumnLeft'),
            tooltip: this.translation.translate('estimates.contextMenu.insertColumnLeft')
        },
        {
            commandName: "estimateItems.InsertColumnRight",
            menuLabel: this.translation.translate('estimates.contextMenu.insertColumnRight'),
            buttonLabel: this.translation.translate('estimates.contextMenu.insertColumnRight'),
            tooltip: this.translation.translate('estimates.contextMenu.insertColumnRight')
        },
        {
            commandName: "estimateItems.HideColumn",
            menuLabel: this.translation.translate('estimates.contextMenu.hideColumn'),
            buttonLabel: this.translation.translate('estimates.contextMenu.hideColumn'),
            tooltip: this.translation.translate('estimates.contextMenu.hideColumn')
        },
        {
            commandName: "estimateItems.RemoveColumn",
            menuLabel: this.translation.translate('estimates.contextMenu.removeColumn'),
            buttonLabel: this.translation.translate('estimates.contextMenu.removeColumn'),
            tooltip: this.translation.translate('estimates.contextMenu.removeColumn')
        },
        {
            commandName: "estimateItems.SortColumnAZ",
            menuLabel: this.translation.translate('estimates.contextMenu.sortColumnAZ'),
            buttonLabel: this.translation.translate('estimates.contextMenu.sortColumnAZ'),
            tooltip: this.translation.translate('estimates.contextMenu.sortColumnAZ')
        },
        {
            commandName: "estimateItems.SortColumnZA",
            menuLabel: this.translation.translate('estimates.contextMenu.insertColumnLeft'),
            buttonLabel: this.translation.translate('estimates.contextMenu.insertColumnLeft'),
            tooltip: this.translation.translate('estimates.contextMenu.insertColumnLeft')
        },
        {
            commandName: "estimateItems.UnhideColumnLeft",
            menuLabel: this.translation.translate('estimates.contextMenu.unhideColumnLeft'),
            buttonLabel: this.translation.translate('estimates.contextMenu.unhideColumnLeft'),
            tooltip: this.translation.translate('estimates.contextMenu.unhideColumnLeft')
        },
        {
            commandName: "estimateItems.UnhideColumnRight",
            menuLabel: this.translation.translate('estimates.contextMenu.unhideColumnRight'),
            buttonLabel: this.translation.translate('estimates.contextMenu.unhideColumnRight'),
            tooltip:this.translation.translate('estimates.contextMenu.unhideColumnRight')
        }];
    }
}

class CommandInfoEntry {
    commandName: string;
    menuLabel: string;
    buttonLabel: string;
    tooltip: string;
}

