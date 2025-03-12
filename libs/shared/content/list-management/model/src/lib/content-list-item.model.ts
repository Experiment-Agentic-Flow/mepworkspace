export interface ContentListItem {
  /** Unique identifier of the list item */
  id: string;

  /** Identifier of the list containing the item */
  listId: string;

  /** Description of the item */
  description: string;

  /** Value to indicate where the item originated. An item can be relocated with a combination of this and the source identifier property */
  source?: string;

  /** Identifier of the item in relation to the source */
  sourceIdentifier?: string;

  /** The order of the item in the list */
  orderKey?: number;

  /** Set of additional properties relating to the item */
  itemProps: any;

  /** Set of sanitized properties relating to the item. Populated for imported data only */
  sanitizedProps?: any;
}
