
import { Component, ElementRef, Renderer2, forwardRef, OnInit } from "@angular/core";
import { Location } from "@angular/common";
import { FlexGridColumnPanelComponent } from "../../../../common/wijmo/flexgrid/overlay/children/FlexGridColumnPanelComponent";
import { GridOverlayChildComponent } from "../../../../common/grid/overlay/GridOverlayComponent";
import { Column } from "wijmo/wijmo.grid";
import { CollectionView, SortDescription, IPredicate } from "wijmo/wijmo";
import { ViewUtils } from "../view/ViewUtils";
import { ColumnInfo } from "../view/ViewInfo";
import { FieldInfo, DataEntryMode } from "../data/FieldInfo";

/**
 * A grid overlay child component that provides a menu for inserting a column.
 */
@Component({
    selector: "flexgrid-overlay-twine-insertcolumnmenu",
    templateUrl: "./InsertColumnMenuComponent.html",
    styleUrls: [
        "./InsertColumnMenuComponent.css"
    ],
    providers: [
        { provide: GridOverlayChildComponent, useExisting: forwardRef(() => InsertColumnMenuComponent) }
    ]
})
export class InsertColumnMenuComponent extends FlexGridColumnPanelComponent implements OnInit {
    // Available columns
    private columns: CheckableColumn[];
    private _isOpened = false;
    columnsView: CollectionView;

    constructor(
        hostElement: ElementRef,
        htmlRenderer: Renderer2,
        private location: Location) {

        super(hostElement, htmlRenderer);

        this.columns = [];
        this.columnsView = new CollectionView();
        this.thisFilterFunction = this.filterFunction.bind(this);
    }

    protected get name(): string {
        return "insertcolumnmenu";
    }

    protected get panelWidth(): number {
        // Must match .Main.width
        return 322;
    }

    public get isOpened(): boolean {
        return this._isOpened;
    }

    public set isOpened(value: boolean) {
        let changed = this._isOpened !== value;
        this._isOpened = value;

        // ideally the command button for activating this panel will show a pushed/checked state when the command is activated,
        // so we need to tell the button when the state has changed
        if (changed)
            this.spreadsheetComponent.commandExecuter.commandStateChanged();
    }


    protected preShow() {
        this.searchOpen = false;
        this._filter = "";
        this.sorting = false;
        this.ascending = true;

        const loadedColumns: CheckableColumn[] = [];
        this.fieldInfoList.forEach(fi => loadedColumns.push(new CheckableColumn(fi)));

        // for now, make sure any columns in the grid are also in the checklist, because
        // we have test estimates that are not entirely correctly formed
        if (this.viewState) {
            let currentColumns = this.viewState.columns;
            currentColumns.forEach((ci) => {
                if (!loadedColumns.any((cc) => cc.fieldName == ci.fieldName))
                    loadedColumns.push(new CheckableColumn(ci));
            });
        }

        this.columns = loadedColumns;

        // Exclude those on grid
        this.flexGrid.columns.forEach(gc => {
            const cc = this.columns.firstOrDefault(c => gc.binding === c.fieldName);
            if (cc)
                this.columns.remove(cc);
        });

        this.columnsView = new CollectionView(this.columns);
        this.columnsView.sortDescriptions.push(new SortDescription(InsertColumnMenuComponent.fieldDisplayNameConst, this.ascending));
        this.isOpened = true;
    }

    ngOnInit() {
        // TODO: FIX! Replaced with ngx-perfect-scrollbar in Angular which is in the template.  Make sure it works correctly.
        // https://github.com/zefoy/ngx-perfect-scrollbar

        //// TS way: https://stackoverflow.com/questions/36755625/how-to-import-jquery-and-mcustomscrollbar-plugin-into-angular2-component
        //// Add custom scrollbar to availableColumns.  Do this in a timeout so that the div has enough time to display correctly.
        //setTimeout(() => {
        //    try {
        //        /*$("#columnsDiv")
        //            .mCustomScrollbar({
        //                scrollButtons: { enable: true },
        //                scrollInertia: 50,
        //                mouseWheelPixels: 25,
        //                theme: "dark-thick",
        //                scrollbarPosition: "inside",
        //                live: true
        //            });*/
        //    } catch (ex) {
        //        //wemiException.logException(ex);
        //        console.log("InsertColumnMenuComponent.ngOnInit: " + ex);
        //    }
        //},
        //    800);
    }

    close(): void {
        if (this.columnsToAdd.length > 0) {
            // Clear any changes.
            this.columnsToAdd.forEach(ca => this.gridColumns.remove(ca));
            this.spreadsheetComponent.autoSizeColumnHeaders();
            this.columnsToAdd.clear();
        }

        this.isOpened = false;

        // Call the base to close the menu.
        super.close();
    }

    get enableApply(): boolean {
        return this.columns.any(c => c.isChecked);
    }

    apply(): void {
        if (this.columnsToAdd.length > 0 && this.currentColumn && this.viewState) {
            // Permenantly apply any pending changes.
            this.viewState.columnsInserted(this.columnsToAdd, this.currentColumn.index, this.insertRight);
        }

        // AND close
        this.close();
    }

    // Search/filtering
    private static fieldDisplayNameConst = "fieldDisplayName";
    private thisFilterFunction: IPredicate;
    private _filter = "";

    get filter(): string {
        return this._filter;
    }
    set filter(value: string) {
        if (this._filter != value) {
            this._filter = value;
            this.applyFilter();
        }
    }

    private applyFilter() {
        const cv = this.columnsView;
        if (cv.filter != this.thisFilterFunction) {
            cv.filter = this.thisFilterFunction;
        } else {
            cv.refresh();
        }
    }

    // ICollectionView filter function
    private filterFunction(item: any): boolean {
        const filter = this.filter.toLowerCase();
        if (!filter) {
            return true;
        }
        return item[InsertColumnMenuComponent.fieldDisplayNameConst].toLowerCase().indexOf(filter) > -1;
    }

    searchOpen = false;

    openSearch() {
        this.searchOpen = true;
        // Set focus in a bit delay for binding
        setTimeout(() => $("#searchInput").focus(), 250);
    }

    closeSearch() {
        this.searchOpen = false;
        this.filter = "";
    }

    // Sort
    sorting = false;
    ascending = true;

    //get sortImage(): string {
    //    let filename = this.ascending ? "A-Z" : "Z-A";
    //    if (this.sorting)
    //        filename += "-on";
    //    const relativePath = `images/${filename}.svg`;
    //    return `url(${this.location.prepareExternalUrl(relativePath)})`;
    //}

    sort() {
        this.sorting = true;
        this.ascending = !this.ascending;
        const sd = this.columnsView.sortDescriptions;

        // Can't set property
        // create a new SortDescription object.
        const sdNew = new SortDescription(sd[0].property, this.ascending);

        // remove any old sort descriptors and add the created one.
        sd.splice(0, sd.length, sdNew);
    }

    get viewState() {
        return this.spreadsheetComponent ? this.spreadsheetComponent.viewState : null;
    };

    // Columns to add
    private columnsToAdd: Column[] = [];

    columnChecked(item: CheckableColumn) {
        if (this.currentColumn == null)
            return;

        item.isChecked = !item.isChecked;
        if (item.isChecked) {
            // TODO: Scroll to right when inserting right-most column
            // Insert column
            const column = new Column();
            ViewUtils.loadFlexGridColumn(column, item);

            const pos = this.insertRight ? (this.currentColumn.index + this.columnsToAdd.length) : (this.currentColumn.index + 1);
            this.gridColumns.splice(pos, 0, column);
            this.spreadsheetComponent.autoSizeColumnHeaders();
            // MUST follow above
            this.columnsToAdd.push(column);

        } else {
            const column = this.columnsToAdd.firstOrDefault(c => c.binding === item.fieldName);
            if (column) {
                this.gridColumns.remove(column);
                this.spreadsheetComponent.autoSizeColumnHeaders();
                this.columnsToAdd.remove(column);
            }
        }
    }

    isColumnCurrentOrInserting(column: Column): boolean {
        // Order is important since current is off if any inserting
        if (this.columnsToAdd.length > 0)
            return this.columnsToAdd.any(ca => ca.binding === column.binding);
        else if (this.currentColumn)    // Safety check
        {
            if (this.insertRight ?
                (this.currentColumn.index === column.index + 1) // Panel on the left of column
                : (this.currentColumn.index === column.index - 1))  // Panel on the right of column
                return true;
        }

        return false;
    }

    private _fieldInfoList: FieldInfo[];
    private _fieldInfoListRecTypeId: string | number;
    get fieldInfoList(): FieldInfo[] {
        let recTypeId = this.viewState ? this.viewState.viewRecTypeId : "";

        if (this._fieldInfoList == null || recTypeId != this._fieldInfoListRecTypeId) {
            this._fieldInfoList = this.loadFieldInfoList();
            this._fieldInfoListRecTypeId = recTypeId;
        }

        return this._fieldInfoList;
    }

    private loadFieldInfoList(): FieldInfo[] {
        let list: FieldInfo[];

        if (this.viewState && this.viewState.viewRecParent)
            list = this.viewState.viewRecParent.getFieldInfoList(this.viewState.viewRecTypeId);
        else
            list = [];

        return list;
    }
}

class CheckableColumn extends FieldInfo implements ColumnInfo {
    isChecked: boolean;
    hidden: boolean;
    visible: boolean;
    locked: boolean;
    dataEntryMode: DataEntryMode; // unused, but here to satisfy ColumnInfo

    constructor(fieldInfo: FieldInfo) {
        super(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, fieldInfo.align, fieldInfo.width, fieldInfo.format);
        this.isChecked = false;
        this.hidden = false;
        this.visible = true;
        this.locked = false;
    }
}
