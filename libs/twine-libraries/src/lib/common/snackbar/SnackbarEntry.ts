// Snackbar entry is for reversible operations like add, delete and duplicate, and not for update
export class SnackbarEntry {
    // Unique ID for caller
    caller: string;
    // message type
    messageType: SnackbarEntryMessageType;
    // Translated message to display
    message: string;
    // action type (e.g. Undo, Retry)
    actionType: SnackbarEntryActionType;
    // Data for action
    data: any;
    // Caller supplied action to avoid subscribing EventEmitter
    action: ((data) => void) | undefined;

    constructor(caller: string, messageType: SnackbarEntryMessageType, message: string, actionType: SnackbarEntryActionType, action: ((data) => void) | undefined, data: any) {
        this.caller = caller;
        this.messageType = messageType;
        this.message = message;
        this.actionType = actionType;
        this.data = data;
        this.action = action;
    }
}

export enum SnackbarEntryMessageType {
    Success, 
    //Information,
    //Warning,
    Error
}

export enum SnackbarEntryActionType {
    None,
    Undo,
    Retry
}
