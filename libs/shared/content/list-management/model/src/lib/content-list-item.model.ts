export interface ContentListItem {
  /** Identifier of the list item */
  id: string;

  /** Identifier of the list containing the item */
  listId: string;

  /** Description of the item */
  description: string;

  /** Value to indicate where the item originated. An item can be relocated with a combination of this and the identifier property */
  source: string;

  /** Friendly name for the item source value (used for display purposes) */
  sourceName: string;

  /** Identifier of the item in relation to the source */
  sourceIdentifier: string;

  /** Set of additional properties relating to the item */
  itemProps: any;
}
