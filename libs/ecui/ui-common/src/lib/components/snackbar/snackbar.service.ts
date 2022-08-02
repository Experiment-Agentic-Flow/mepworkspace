import { Injectable, EventEmitter } from '@angular/core'
import { SnackbarEntry, SnackbarEntryMessageType, SnackbarEntryActionType } from "./snackbar-entry"

export enum SnackbarColors {
  primary = "#C6DDEA",
  success = "#D9E6D2",
  warning = "#FFF0C8",
  error = "#F6CBCD"
}

export enum SnackbarBorderColors {
    primary = "#005995",
    success = "#005B34",
    warning = "#E88731",
    error = "#E01C2B"
}

export enum SnackbarTextColors {
    primary = "#004F8D",
    success = "#302F3C",
    warning = "#302F3C",
    error = "#302F3C"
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

    get backGroundColor(): string {
        let color = SnackbarColors.primary;
        if (this.entry) {
            switch (this.entry.messageType) {
                case SnackbarEntryMessageType.Success: {
                    color = SnackbarColors.success;
                    break;
                }
                case SnackbarEntryMessageType.Warning: {
                    color = SnackbarColors.warning;
                    break;
                }
                case SnackbarEntryMessageType.Error: {
                    color = SnackbarColors.error;
                    break;
                }
            }
        }

        return color;
    }

    get textColor(): string {
        let textColor = SnackbarTextColors.primary;
        if (this.entry) {
            switch (this.entry.messageType) {
                case SnackbarEntryMessageType.Success: {
                    textColor = SnackbarTextColors.success;
                    break;
                }
                case SnackbarEntryMessageType.Warning: {
                    textColor = SnackbarTextColors.warning;
                    break;
                }
                case SnackbarEntryMessageType.Error: {
                    textColor = SnackbarTextColors.error;
                    break;
                }
            }
        }

        return textColor;
    }

    get borderColor(): string {
        let borderColor = SnackbarBorderColors.primary;
        if (this.entry) {
            switch (this.entry.messageType) {
                case SnackbarEntryMessageType.Success: {
                    borderColor = SnackbarBorderColors.success;
                    break;
                }
                case SnackbarEntryMessageType.Warning: {
                    borderColor = SnackbarBorderColors.warning;
                    break;
                }
                case SnackbarEntryMessageType.Error: {
                    borderColor = SnackbarBorderColors.error;
                    break;
                }
            }
        }

        return borderColor;
    }
}
