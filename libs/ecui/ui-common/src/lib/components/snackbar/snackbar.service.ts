import { Injectable, EventEmitter } from '@angular/core'
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "./snackbar-entry"

export enum SnackbarColors {
  default = "#009AD9",
  error = "#C40000"
}

// Snackbar service used by components (one at a time)
@Injectable({ providedIn: "root" })
export class SnackbarService {
    // 4 secs
    static readonly intervalMs = 4000;
    onShow = new EventEmitter();
    entry: SnackbarEntry;// | undefined;

    // caller is the router like roles or users of calling component such as RolesComponent
    // SnackbarComponent uses it to detect router change
    // tslint:disable-next-line: no-unnecessary-initializer
    show(caller: string, messageType: SnackbarEntryMessageType, message: string, actionType: SnackbarEntryActionType, action: ((data) => void) | undefined = undefined, data: any = undefined) {
        this.entry = new SnackbarEntry(caller, messageType, message, actionType, action, data);
        this.onShow.emit();
    }

    invokeAction() {
        if (this.entry){
            if (this.entry.action)
                this.entry.action(this.entry.data);

            this.clearEntry();
        }
    }

    // Called during router switch to reset entries
    clearEntry() {
        this.entry = undefined;
    }

    // TODO: decide if we want to do this
    get backGroundColor(): string {
        let color = SnackbarColors.default;
        if (this.entry) {
            switch (this.entry.messageType) {
                case SnackbarEntryMessageType.Error: {
                    color = SnackbarColors.error;
                    break;
                }
                /*
                case SnackbarEntryMessageType.Warning: {
                    // TODO?
                    color = "#???";
                    break;
                }
                case SnackbarEntryMessageType.Information: {
                    // TODO?
                    color = "#???";
                    break;
                }
                */
            }
        }

        return color;
    }
}
