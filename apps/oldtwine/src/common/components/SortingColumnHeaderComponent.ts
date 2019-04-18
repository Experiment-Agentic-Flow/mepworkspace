import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core"
import { Key } from "wijmo/wijmo";

@Component({
    selector: "sorting-column-header",
    templateUrl: "./SortingColumnHeaderComponent.html",
     styleUrls: [
         "./SortingColumnHeaderComponent.css"
     ]
})
export class SortingColumnHeaderComponent<T> implements OnInit {
    @Input() id: string;
    @Input() label: string;
    @Input() accessKey: string = "";
    @Input() fieldName: string;
    @Input() descending: boolean = false;
    @Input() columnHeadersLogic: SortingColumnHeadersLogic<T>;
    @Output() onSortBy = new EventEmitter<string>();
    @Output() onFocusEvent = new EventEmitter<string>();
    @Output() onFocusOutEvent = new EventEmitter<string>();
    @Input() backgroundColor: string;
    @Input() isCssMedium = false;
    @Input() notSortable = false; // allow columns to not support sorting if that makes sense

    constructor() {
    }

    ngOnInit() {
        let breakpoint = 0;
    }

    get getBackgroundColor() {
        if (this.backgroundColor)
            return this.backgroundColor;
        else
            return 'white';
    }

    get showSortArrow(): boolean {
        return ! this.notSortable && this.columnHeadersLogic.rowsHaveBeenSet && this.sortingBy;
    }

    get sortingBy(): boolean {
        return this.columnHeadersLogic.sortingBy.length > 0 && this.fieldName == this.columnHeadersLogic.sortingBy[0];
    }

    get sortingDescending(): boolean {
        return this.sortingBy && this.columnHeadersLogic.sortingDescending.length > 0 && this.columnHeadersLogic.sortingDescending[0];
    }

    applySort() {
        this.columnHeadersLogic.addSort(this.fieldName);
        if (this.onSortBy)
            this.onSortBy.emit(this.id);
    }

    onClick() {
        this.applySort();
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.keyCode === Key.Space) {
            this.applySort();
        }
    }

    onFocus() {
        if (this.onFocusEvent) {
            this.onFocusEvent.emit(this.id);
        }
    }

    onFocusOut() {
        if (this.onFocusOutEvent) {
            this.onFocusOutEvent.emit(this.id);
        }
    }
}


export class SortingColumnHeadersLogic<T> {
    private _rows: T[] | undefined;
    public sortingBy: string[];
    public sortingDescending: boolean[];
    public comparer: (row1: T, row2: T, fieldName: string) => number

    constructor() {
        this._rows = undefined;
        this.sortingBy = [];
        this.sortingDescending = [];
    }

    get rows(): T[] {
        return this._rows == undefined ? [] : this._rows;
    }

    set rows(r: T[]) {
        this._rows = r;
    }

    get rowsHaveBeenSet(): boolean {
        return this._rows != undefined;
    }

    addSort(fieldName: string, descendingOptional: boolean | undefined = undefined) {
        let newFieldNames: string[] = [];
        let newDescendings: boolean[] = [];

        newFieldNames = this.sortingBy.slice();
        newDescendings = this.sortingDescending.slice();

        let ix = newFieldNames.indexOf(fieldName);
        if (ix == 0) {
            if (descendingOptional != undefined)
                newDescendings[ix] = descendingOptional; 
            else
                newDescendings[ix] = !newDescendings[ix];

        } else if (ix > 0) {
            let newDescending = newDescendings[ix];
            if (descendingOptional != undefined)
                newDescending = descendingOptional;
            newFieldNames.removeAtIndex(ix);
            newDescendings.removeAtIndex(ix);
            newFieldNames.splice(0, 0, fieldName);
            newDescendings.splice(0, 0, newDescending);

        } else {
            newFieldNames.splice(0, 0, fieldName);
            newDescendings.splice(0, 0, descendingOptional == undefined ? false : descendingOptional);
        }

        this.sortingBy = newFieldNames;
        this.sortingDescending = newDescendings;
        this.sortRows();
    }

    sortRows() {
        if (this._rows)
            this._rows.sort((elem1, elem2) => this.compareRows(elem1, elem2, this.sortingBy, this.sortingDescending));
    }

    // TODO: borrowed this from FieldUtils, need to move FieldUtils to common
    // Given a dotted field name, like "item.name", return the name property of the item object.  Any number of dots allowed..
    private getValueFromPropertyPath(dataItem: Object, fieldName: string): Object | undefined {
        if (dataItem == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;

        if (havePath) {
            const parts = fieldName.split(".");
            let obj = dataItem;

            for (let ix = 0; ix < parts.length; ++ix) {
                const part = parts[ix];
                if (obj == undefined || obj[part] == undefined)// || !obj.hasOwnProperty(part))
                    return undefined;

                obj = obj[part];
            }

            return obj;
        }

        return dataItem[fieldName];
    }

    private compareRows(row1: T, row2: T, sorts: string[], direction: boolean[]): number {
        let cmp = 0;
        let ix;
        const numberOfFields = sorts.length;

        for (ix = 0; ix < numberOfFields; ix++) {
            const fieldName = sorts[ix];
            const descending = direction[ix];

            if (this.comparer) { // can set a special comparer routine if the default does not meet you needs
                cmp = this.comparer(row1, row2, fieldName);
            } else {
                let value1 = this.getValueFromPropertyPath(row1, fieldName) as string | number | boolean | Date;
                let value2 = this.getValueFromPropertyPath(row2, fieldName) as string | number | boolean | Date;

                if (value1 == undefined && value2 == undefined)
                    cmp = 0;
                else if (value1 == undefined && value2 != undefined)
                    cmp = -1;
                else if (value1 != undefined && value2 == undefined)
                    cmp = 1;
                else {
                    if (typeof value1 == "string")
                        value1 = value1.toLowerCase();
                    if (typeof value2 == "string")
                        value2 = value2.toLowerCase();

                    if (value1 < value2)
                        cmp = -1;
                    else if (value1 > value2)
                        cmp = 1;
                    else
                        cmp = 0;
                }
            }

            if (cmp !== 0) {
                if (descending)
                    cmp = -cmp;
                break;
            }
        }
        return cmp;
    }
}

