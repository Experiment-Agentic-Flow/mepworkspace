/*
 * this code was for ProjectSight - TWINE will  do things differently
 */

/*
import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Column } from 'common/grid/Column'
import { ColumnsViewSource } from './ColumnsViewSource'

enum TriState {
    Idle = 0,
    Hover = 1,
    Checked = 2
};

// This is the list of columns in the current grid view, in order, and draggable
@Component({
    selector: 'columns-view',
    templateUrl: './ColumnsViewComponent.html',
    styleUrls: [
        './ColumnsViewComponent.css'
    ]
})
export class ColumnsViewComponent implements OnInit, AfterViewInit {

    private _columnsSource: ColumnsViewSource;
    @Input()
    set columnsSource(value: ColumnsViewSource) {
        if (this._columnsSource == null)
            this._columnsSource = value;
    }

    private _topLockedColumnCount = 1;
    private _allColumns: Array<CheckableColumn>;

    nomenclature = {
        columns: "Columns",
        addColumns: "Add Columns",
        clear: "Clear",
        selectAll: "Select All",
        totalFormat: "{0} of {1}",
        cancel: "Cancel",
        apply: "Apply"
    };

    constructor() {

        console.log("ColumnsView Constructor");
    }

    ngOnInit() {
        if (this._columnsSource == null)
            throw "Must set [columnsSource] on <column-view> component.";

        this._columnsSource.columnsLoaded$.subscribe(() => this.onColumnsLoaded());

        try {
            this.loadNomenclature();
        } catch (ex) {
            // TODO: FIX! Add handling
            console.log(ex);
        }

        // TODO: FIX! Replaced with ngx-perfect-scrollbar in Angular which is in the template.  Make sure it works correctly.
        // https://github.com/zefoy/ngx-perfect-scrollbar

        //// TS way: https://stackoverflow.com/questions/36755625/how-to-import-jquery-and-mcustomscrollbar-plugin-into-angular2-component
        //// Add custom scrollbar to availableColumns.  Do this in a timeout so that the div has enough time to display correctly.
        //setTimeout(() => {
        //    try {
        //        $("#availableColumns")
        //            .mCustomScrollbar({
        //                scrollButtons: { enable: true },
        //                scrollInertia: 50,
        //                mouseWheelPixels: 25,
        //                theme: "dark-thick",
        //                scrollbarPosition: "inside",
        //                live: true
        //            });
        //    } catch (ex) {
        //        // TODO: FIX! Add handling
        //        console.log(ex);
        //    }
        //},
        //    800);
    }

    ngAfterViewInit() {
        // TODO: FIX! Replace with typescript popup library 
        //ColumnListPopupModule.initialize();
    }

    //
    // @description Loads all necessary nomenclature
    // @returns {void}
    // 
    private loadNomenclature(): void {
        // Exceptions are handled by the caller

        // Note that during some part of the serialization process, the casing of the item is changed, so just start out that way
        // TODO: FIX! Replace ProjectSight nomenclature.
        //const keys:string[] = [];
        //for (let prop in this.nomenclature) {
        //    if (this.nomenclature.hasOwnProperty(prop)) {
        //        keys.push(prop);
        //    }
        //}
        //NomenclatureProvider.GetNomenclature(NomenclatureMasterAreas.AllApplications, NomenclatureMasterAllApplicationSubAreas.ListViewColumnSelector, NomenclatureMasterFormCategories.NonFieldLabel, keys)
        //    .done(result => {
        //        try {
        //            if (!result || result.length === 0) {
        //                return;
        //            }
        //            for (let prop in this.nomenclature) {
        //                if (this.nomenclature.hasOwnProperty(prop)) {
        //                    if (result[prop]) {
        //                        this.nomenclature[prop] = result[prop];
        //                    }
        //                }
        //            }
        //        } catch (ex) {
        //            wemiException.logException(ex);
        //        }
        //    });
    }

    private onColumnsLoaded(): void {
        this._allColumns = this._columnsSource.availableColumns.map(c => {
            return {
                column: c,
                // Match and visible
                isChecked: this._columnsSource.viewColumns.any(vc => vc.fieldName === c.fieldName && vc.visible)
            };
        });
        this._allColumns.sort((a, b) => this.sortByColumnCaption(a.column, b.column));
    }

    get viewColumnsList() {
        return this._columnsSource.viewColumns;
    }

    tileDisplayName(item: Column): string {
        let name = "";
        if (item.caption)
            name += item.caption;
        else
            name += item.fieldName;

       // name += ' (' + item.columnOrder + ')';

        return name;
    }

    // Click handlers

    removeColumnClick(column: Column) {

        const checkableColumn = this._allColumns.find(cc => cc.column.fieldName == column.fieldName);
        if (checkableColumn != null)
            checkableColumn.isChecked = false;

        this._columnsSource.removeColumn(column);
        this._columnsSource.save();

        this.updateGridColumns();
    }

    addColumnClick() {
        console.log("AddColumn was clicked");

        // Open Popup
        // TODO: FIX! Replace with Typescript library
        //ColumnListPopupModule.openPopup();
    }

    canDeleteColumn(column: Column): boolean {
        return this._columnsSource.canRemoveColumn(column);
    }

    canMoveColumn(column: Column): boolean {
        return this._columnsSource.canMoveColumn(column);
    }

    // drag and drop

    allowDropColumn(event) {
        console.log("allow drop");
        event.preventDefault();
    }

    dragColumn(event) {
        console.log("dragging");
        console.log("dragging: " + event.target.id);
        event.dataTransfer.setData("text", event.target.id);
    }

    dropColumn(event) {
        console.log("dropped");
        console.log("dropped: " + event.target.id);

        event.preventDefault();

        const data: string = event.dataTransfer.getData("text");
        const pathFrom = data.split("."); // the dragged data is in the form "parentid.elementid"
        const groupDraggedFrom = pathFrom[0];
        const nameDraggedFrom = pathFrom[1];

        let drop = event.target;
        while (drop && !drop.id.startsWith("columnsViewPane.")) {
            drop = drop.parentElement;
        }

        if (drop == undefined)
            return;

        const pathTo = drop.id.split("."); // the dragged data is in the form "parentid.elementid"
        const groupDroppedOn = pathTo[0];
        const nameDroppedOn = pathTo[1];

        if (nameDroppedOn == nameDraggedFrom)
            return;

        // figure out where the drag and drop occurred
        const sourceColumn = this._columnsSource.findViewColumnByName(nameDraggedFrom);
        if (sourceColumn == null)
            return;

        const targetColumn = this._columnsSource.findViewColumnByName(nameDroppedOn);
        if (targetColumn == null)
            return;

        console.log("on:" + targetColumn.columnOrder + "  from:" + sourceColumn.columnOrder);

        this._columnsSource.moveColumn(sourceColumn, targetColumn);
        this._columnsSource.save();
    }


    // add, remove, move for columns

    //
    // the checkbox dialog
    //

    get addColumnsList(): Array<CheckableColumn> {
        return this._allColumns;
    }

    get xOfTotal(): string {

        if (this._allColumns == null)
            return "---";

        let str = this.nomenclature.totalFormat.replace("{0}", "" + (this.addColumnsList.filter(cc => cc.isChecked).length - this._topLockedColumnCount));
        str = str.replace("{1}", "" + (this.addColumnsList.length - this._topLockedColumnCount));
        return str;
    }

    checkBoxDisplayName(item: Column): string {
        if (item.caption)
            return item.caption;
        else
            return item.columnName;
    }

    // Click handlers

    public checkBoxClicked(columnClicked: CheckableColumn) {
        console.log("clicked: " + columnClicked.column.fieldName);
        columnClicked.isChecked = !columnClicked.isChecked;
    }

    private changeElementClasses(elem: HTMLElement, clsToAdd: string, clsToRemove: string) {
        if (elem.classList.contains(clsToRemove))
            elem.classList.remove(clsToRemove);
        if (!elem.classList.contains(clsToAdd))
            elem.classList.add(clsToAdd);
    }

    public applyClicked() {
        console.log("clicked Done");

        // Columns are always added to front of the list, so we work backwards
        // through the array so that the new columns end up in alphabetical order
        // the the view list.
        this._allColumns.slice().reverse().forEach(cc => {

            const viewColumn = this.viewColumnsList.find(vc => vc.fieldName == cc.column.fieldName);
            if (cc.isChecked) {
                if (viewColumn == undefined) {
                    // Column is checked for inclusion in view, but does not already exists, so add it.
                    if (cc.column.width === 0) {
                        // Restore to default or it'll be invisible
                        cc.column.width = 100;
                    }
                    this._columnsSource.addColumn(cc.column);
                } else if (!viewColumn.visible) {
                    // Column is checked for inclusion in view, but was hidden before, so add it.
                    this._columnsSource.addColumn(cc.column);
                }
            }
            else if (!cc.isChecked && viewColumn != undefined) {
                // Column not checked for inclusion in view, but it exists in the view, so remove it.
                this._columnsSource.removeColumn(cc.column);
            }
        });

        this._columnsSource.save();

        this.updateGridColumns();
    }

    private updateGridColumns() {

        if (this._columnsSource.columnsUpdate) {
            this._columnsSource.columnsUpdate();
        }
    }

    public cancelClicked() {
        console.log("clicked Cancel");

        // Reset checked states.
        this._allColumns.forEach(
            cc => cc.isChecked = this.viewColumnsList.any(vc => vc.fieldName == cc.column.fieldName));
    }

    clearClicked() {
        // Clear all except frozen columns.
        this._allColumns.forEach(cc => cc.isChecked = false || cc.column.frozen);
    }

    selectAllClicked() {
        this._allColumns.forEach(cc => cc.isChecked = true);
    }

    private sortByColumnOrder(column1: Column, column2: Column) {
        if (column1 && column2)
            return column1.columnOrder - column2.columnOrder;

        if (column1)
            return -1;

        return 1;
    }

    private sortByColumnCaption(column1: Column, column2: Column) {
        if (column1 && column2) {
            // Caption is missing sometimes, so use field name if it is.
            const caption1 = Object.defaultIfUndefined<string>(column1.caption, column1.fieldName);
            const caption2 = Object.defaultIfUndefined<string>(column2.caption, column2.fieldName);

            if (caption1 < caption2)
                return -1;

            if (caption1 > caption2)
                return 1;

            return 0;
        }

        if (column1)
            return -1;

        return 1;
    }
}

class CheckableColumn {

    column: Column;
    isChecked: boolean;
}
*/