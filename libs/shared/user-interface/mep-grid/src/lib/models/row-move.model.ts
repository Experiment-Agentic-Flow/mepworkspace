/**
 * Represents a row move operation in the grid where an item is moved to a new position
 * based on the lower and upper bound items in the grid
 */

export interface RowMove {
  /**
   * The item being moved in the grid.
   */
  itemToMove: any;

  /**
   * The key of the item that will be directly **above** the moved item after repositioning.
   *
   * This is null if the item is moved to the **top** of the grid.
   */
  lowerBoundKey: any | null;

  /**
   * The key of the item that will be directly **below** the moved item after repositioning.
   *
   * This is null if the item is moved to the **bottom** of the grid.
   */
  upperBoundKey: any | null;
}
