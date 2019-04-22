import { StatusBarEntry } from "./StatusBarEntry"
import { Message } from "../../../../common/messaging/MessageService"
import { LocaleFormats } from './Region'

export class StatusBar {
    protected _data: StatusBarEntry[];

    constructor() {
        this._data = [];
    }

    get data(): StatusBarEntry[] {
        return this._data;
    }

    // public for test
    public setStatusEntries(message: Message): void {
        const entries = message.content.entries as StatusBarEntry[];
        entries.forEach((v) => this._data.push(v));
    }

    public removeStatusEntry(message: Message): void {
        const fieldName = message.content.fieldName as string;
        //var index = message.content.index as number;
        for (let ix = this._data.length - 1; ix >= 0; ix--)
            if (this._data[ix].fieldName === fieldName)
                this._data.splice(ix, 1);
    }

    public insertStatusEntry(message: Message): void {
        const entry = message.content.entry as StatusBarEntry;
        let index = message.content.index as number;

        // remove it if it is already there
        for (let ix = this._data.length - 1; ix >= 0; ix--) {
            if (this._data[ix].fieldName === entry.fieldName)
                this._data.splice(ix, 1);
        }

        if (index < 0)
            index = this._data.length;
        else if (index >= this._data.length)
            index = this._data.length;

        if (index === this._data.length)
            this._data.push(entry);
        else
            this._data.splice(index, 0, entry);
    }

    // this does formatting as needed
    public setEntryValue(entry: StatusBarEntry, value: any): void {
        if (typeof value === "undefined")
            entry.value = "---";
        else if (typeof value === "number")
            if (entry.format)
                entry.value = LocaleFormats.getFormattedNumberText(value, entry.format);
            else {
                entry.value = value.toString();
            }
        else if (value === null)
            entry.value = "---";
        else
            entry.value = value.toString();
    }

    // TODO: Pull in what can be tested here

    // For unit test only
    static getStatusBarEntries(): StatusBarEntry[] {
        const entries: StatusBarEntry[] = [];
        entries.push({ fieldName: "current.viewName", fieldDisplayName: 'View', value: 'Uniformat Lvl 1 - 4', format: "" });
        entries.push({ fieldName: "viewRecParent.totals.total", fieldDisplayName: 'Estimate Total', value: '$65,092,102', format: "C0" });
        entries.push({ fieldName: "viewRecParent.totals.totalUnitPrice", fieldDisplayName: 'Estimate Unit Cost', value: '$13,039', format: "C0" });
        entries.push({ fieldName: "viewRec.totalUnitPrice", fieldDisplayName: 'Item Unit Cost', value: '$123.45', format: "C2" });
        entries.push({ fieldName: "viewRec.total", fieldDisplayName: 'Item Labor Total', value: '$1,232,864', format: "C0" });
        // entries.push({ fieldName: "item.itemLaborTotal", fieldDisplayName: 'Item Labor Total', value: '$1,232,864', format: "C0" });
        entries.push({ fieldName: "current.costLibrary", fieldDisplayName: 'Cost Library', value: 'RS Means SW', format: "" });

        return entries;
    }
}
