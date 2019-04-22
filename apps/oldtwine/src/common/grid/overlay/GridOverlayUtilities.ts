import { Rectangle } from "../../../common/drawing/Rectangle"

/**
 * Values representing the different areas of a grid.
 */
export enum GridPanelType {
    TopLeft = 0,
    ColumnHeader = 1,
    RowHeader = 2,
    Cells = 3,
    BottomLeft = 4,
    ColumnFooter = 5
}

/**
 * Represents an area on an overlay.
 */
export class OverlayBounds extends Rectangle {

    private _visible: Rectangle

    /**
     * Initializes a new instance of OverlayBounds
     * @param x1 {number} - The left portion of the top-left point.
     * @param y1 {number} - The top portion of the top-left point.
     * @param x2 {number} - The right portion of the bottom-right point.
     * @param y2 {number} - The bottom portion of the bottom-right point.
     */
    constructor(x1: number, y1: number, x2: number, y2: number) {
        super(x1, y1, x2, y2);

        this._visible = this;
    }

    /**
     * Gets the bounds representing the visible portion of the overall bounds objects.
     */
    get visible(): Rectangle {
        return this._visible;
    }

    /**
     * Gets whether or not the bounds are partially visible on the grid.
     * This will be true if the bounds and the visible rectangle are not the same.
     */
    get isPartiallyVisible(): boolean {
        return !this.equals(this._visible);
    }

    /**
     * Sets the visible property based on the provided rectangle defining the visible bounds.
     * @param visibleBounds
     */
    applyVisibleArea(visibleArea: Rectangle) {

        if (visibleArea == null)
            this._visible = this;
        else
            this._visible = new Rectangle(
                Math.max(this.topLeft.x, visibleArea.topLeft.x),
                Math.max(this.topLeft.y, visibleArea.topLeft.y),
                Math.min(this.bottomRight.x, visibleArea.bottomRight.x),
                Math.min(this.bottomRight.y, visibleArea.bottomRight.y));
    }
}

/**
 * Represents a row on a grid.
 */
export interface GridRow {
    /**
     * The raw row.  This is grid specific.
     */
    raw: any;

    /**
     * The index of the row.
     */
    index: number;

    /**
     * Whether or not the row is frozen.
     */
    isFrozen: boolean

    /**
     * The data associated with the row.
     */
    data: any
}

/**
 * Represents a column on a grid.
 */
export interface GridColumn {
    /**
    * The raw column.  This is grid specific.
    */
    raw: any;

    /**
     * The name of the column.
     */
    name: string;

    /**
     * The binding of the column
     */
    binding: string;

    /**
     * The index of the column.
     */
    index: number;

    /**
     * Whether or not the column is frozen.
     */
    isFrozen: boolean
}

/**
 * Defines the members that a class that provides the location for
 * an element should implement.
 */
export interface GridOverlayElementLocationProvider {
    /**
     * Gets the location at which to place an element.  This includes the top-left and
     * bottom-right points, as well as the width and height.
     */
    getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null;
}

/**
 * Defines the members that a class used for finding a location on a grid should implement.
 */
export interface GridLocationFinder {

    /**
     * Finds the column that is selected by the provided function.
     * @param panelType {GridPanelType} - The panel to search for the column.
     * @param columnFinder {{(column: GridColumn): boolean }} - A function that searches the columns and returns true when the correct columns is found.
     * @returns {GridColumn} - The column or null if it is not found.
     */
    // NOTE: (ED - 102717) We should probably create a grid agnostic column interface, but I don't want spend
    // the time to do that right now.  Callers can just specify the column class type.
    getColumn(v: GridPanelType, columnFinder: { (column: GridColumn): boolean }): GridColumn | null;

    /**
     * Finds the row that is selected by the provided function.
     * @param panelType {GridPanelType} - The panel to search for the row.
     * @param rowFinder {{(row: GridRow): boolean }} - A function that searches the rows and returns true when the correct row is found.
     * @returns {any} - The row or null if it is not found.
     */
    // NOTE: (ED - 102717) We should probably create a grid agnostic row interface, but I don't want spend
    // the time to do that right now.  Callers can just specify the row class type.
    getRow(panelType: GridPanelType, rowFinder: { (row: GridRow): boolean }): GridRow | null;

    /**
     * Finds the index of the column that is selected by the provided function.
     * @param panelType {GridPanelType} - The panel to search for the column.
     * @param columnFinder {{(column: any): boolean }} - A function that searches the columns and returns true when the correct columns is found.
     */
    // NOTE: (ED - 102717) We should probably create a grid agnostic column interface, but I don't want spend
    // the time to do that right now.  Callers can just specify the column class type.
    getColumnIndex(panelType: GridPanelType, columnFinder: { (column: GridColumn): boolean }): number | null;

    /**
     * Finds the index of the row that is selected by the provided function.
     * @param panelType {GridPanelType} - The panel to search for the row.
     * @param rowFinder {{(row: any): boolean }} - A function that searches the rows and returns true when the correct row is found.
     */
    // NOTE: (ED - 102717) We should probably create a grid agnostic row interface, but I don't want spend
    // the time to do that right now.  Callers can just specify the row class type.
    getRowIndex(panelType: GridPanelType, rowFinder: { (row: GridRow): boolean }): number | null;

    /**
     * Gets the bounds of the specified cell (row, column) in overlay coordinates.
     * @param panelType {GridPanelType} - The panel to search for the cell.
     * @param row {number} - The index of the row in the specified panel.
     * @param column {number} - The index of the column in the specified panel.
     * @returns {OverlayCellBounds} - The bounds of the cell (top-left and bottom-right).
     */
    getCellBounds(panelType: GridPanelType, row: number, column: number): OverlayBounds | null;

    /**
     * Gets the bounding rectangle of the entire grid.
     */
    getGridBounds(): OverlayBounds | null;

    /**
     * Gets the bounding rectangle for the specified panel.
     * @param panelType {GridPanelType} - The type of the panel to get the bounds for.
     * @returns {OverlayBounds} - The bounds for the specified panel.
     */
    getPanelBounds(panelType: GridPanelType): OverlayBounds | null;
}