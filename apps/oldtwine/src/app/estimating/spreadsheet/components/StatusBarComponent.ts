import { Component } from "@angular/core";

import { StatusBar } from "../data/StatusBar";
import { StatusBarMessages } from "../Messages"
import { Message, MessageService } from "../../../../common/messaging/MessageService"
import { ViewRec, ViewRecParent } from "../view/ViewUtils"
import { StatusBarEntry } from "../data/StatusBarEntry"

import { MockData } from "../mockData/MockData"

@Component({
    selector: "twine-statusbar",
    templateUrl: "./StatusBarComponent.html",
    styleUrls: [
        "./StatusBarComponent.css"
    ]
})
export class StatusBarComponent extends StatusBar {

    private _messageService: MessageService;
    private _entriesChangedListeners: Array<string>;

    constructor(messageService: MessageService) {

        super();

        this._messageService = messageService;

        this._entriesChangedListeners = new Array<string>();

        this._messageService.addHandler(
            StatusBarMessages.updateStatusEntryValue,
            message => {
                this.updateStatusEntryValue(message);
            });

        this._messageService.addHandler(
            StatusBarMessages.updateStatusEntryValues,
            message => {
                this.updateStatusEntryValues(message);
            });

        this._messageService.addHandler(
            StatusBarMessages.setStatusEntries,
            message => {
                this.setStatusEntries(message);
            });

        this._messageService.addHandler(
            StatusBarMessages.insertStatusEntry,
            message => {
                this.insertStatusEntry(message);
            });

        this._messageService.addHandler(
            StatusBarMessages.removeStatusEntry,
            message => {
                this.removeStatusEntry(message);
            });

        this._messageService.addHandler(
            StatusBarMessages.addEntriesUpdatedListener,
            message => {
                this.addEntriesUpdatedListener(message);
            });

        // TEST DATA.
        const statusBarEntries = MockData.getStatusBarEntries();
        this.setStatusEntries({
            id: "",
            type: StatusBarMessages.setStatusEntries,
            content: {
                entries: statusBarEntries
            }
        });
    }

    private updateStatusEntryValue(message: Message): void {
        var newEntry = message.content.entry as StatusBarEntry;
        this._data.forEach((entry) => {
            if (entry.fieldName === newEntry.fieldName) this.setEntryValue(entry, newEntry.value);
        });
    }

    private updateStatusEntryValues(message: Message): void {
        const recPrefix = "viewRec.";
        const recParentPrefix = "viewRecParent.";
        const currentPrefix = "current.";
        const viewRec: ViewRec = message.content.viewRec;
        const viewRecParent: ViewRecParent = message.content.viewRecParent;
        const current = message.content.current;

        if (viewRec)
            this._data.forEach((entry) => {
                if (entry.fieldName.startsWith(recPrefix)) {
                    const fieldName = entry.fieldName.substr(recPrefix.length);
                    const value = viewRec.getFieldValue(fieldName);
                    this.setEntryValue(entry, value);
                }
            });

        if (viewRecParent)
            this._data.forEach((entry) => {
                if (entry.fieldName.startsWith(recParentPrefix)) {
                    const fieldName = entry.fieldName.substr(recParentPrefix.length);
                    const value = viewRecParent.getFieldValue(fieldName);
                    this.setEntryValue(entry, value);
                }
            });

        if (current)
            this._data.forEach((entry) => {
                if (entry.fieldName.substr(0, currentPrefix.length) === currentPrefix) {
                    const fieldName = entry.fieldName.substr(currentPrefix.length);
                    const value = current[fieldName];
                    this.setEntryValue(entry, value);
                }
            });
    }

    public setStatusEntries(message: Message): void {
        super.setStatusEntries(message);
        this.notifyUpdateListeners();
    }

    public removeStatusEntry(message: Message): void {
        super.removeStatusEntry(message);
        this.notifyUpdateListeners();
    }

    public insertStatusEntry(message: Message): void {
        super.insertStatusEntry(message);
        this.notifyUpdateListeners();
    }

    private addEntriesUpdatedListener(message: Message): void {
        const listener = message.content.listener as string;
        this._entriesChangedListeners.push(listener);

        if (message.content.notifyOnAdd) {
            this.notifyUpdateListener(listener, this._data);
        }
    }

    private notifyUpdateListener(listener: string, entries: StatusBarEntry[]): void {
        this._messageService.sendMessage({
            id: "",
            type: listener,
            content: {
                entries: entries
            }
        });
    }

    private notifyUpdateListeners(): void {
        this._entriesChangedListeners.forEach((listener) => {
            this.notifyUpdateListener(listener, this._data);
        });
    }
}
