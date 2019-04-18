
/**
 * Defines members for locating a cell by row and column index.
 */
export interface Cell {
    row: number;
    column: number;
}

/**
 * Defines members for locating a cell by some unspecified identifier for row and column.
 * The identifiers are simple strings so it could be number, name, type, or whatever.  It
 * is up to the source and receiver to agree on how the values should be used to locate a cell.
 */
export interface CellIdentifier {
    row: string;
    column: string;
}