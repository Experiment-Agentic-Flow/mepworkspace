import { Injectable, EventEmitter } from "@angular/core"
import { ItemRow } from "../../components/costlibraries/ItemRowContainer/item-row";
import { Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";

export enum RowHelperColors {
    hilite = "#ECF3F8",
    hover = "#ECF3F8",
    newState = "#CFE1EE",
    default = "white"
}

// Simple service to maintain hovering and hiliting row between a container and its components. 
// The former needs to reset helper's old state (if any), but the latter shouldn't.
// TODO: Replace Admin's RoleHelper, and potential issue if used by more than 1 container at the same time.
@Injectable({ providedIn: "root" })
export class RowHelper {
    // Hilite means the row's inputs are clicked or focused
    hilitingRow: any;
    hoveringRow: any;

    rowHilited(row: any) {
        // Caller (Role) may do this
        //if (!role.isLocked)
            this.hilitingRow = row;
    }

    isHiliting(row: any) {
        return row == this.hilitingRow;
    }

    isHovering(row: any) {
        return row == this.hoveringRow;
    }

    reset(){
        this.hilitingRow = undefined;
        this.hoveringRow = undefined;
    }
}
/*
// Simple service between item rows, but could expand its role as replacement for various outputs, as done by rowCreated.
@Injectable({ providedIn: "root" })
export class ItemRowService {
    private _valueChangedItemRow: ItemRow;
    private _expandedItemRow: ItemRow;

    rowCollapsed = new EventEmitter<ItemRow>();
    rowCreated = new EventEmitter<ItemVM>();

    set expandedItemRow(itemRow: ItemRow){
        this._expandedItemRow = itemRow;
    }
    
    set changedItemRow(itemRow: ItemRow){
        if (itemRow == this._expandedItemRow)
            this._valueChangedItemRow = itemRow;
    }

    // An expanded row just collapsed, so let its other row know and update
    set collapsedRow(value: ItemRow) {
        // Give rows time to show up
        if (this._expandedItemRow && this._expandedItemRow === this._valueChangedItemRow){
            setTimeout(() => {
                this.rowCollapsed.emit(value);
            }, 250);
        }
    }

    clearCollapsedRow(){
        this._expandedItemRow = this._valueChangedItemRow = undefined;
    }
}
*/