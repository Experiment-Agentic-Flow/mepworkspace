export interface ContentList {
  /** The unique identifier of the content list */
  id: string;

  /** The parent identifier of the content list */
  parentId: string;

  /** Reference to the entity the content list is associated with */
  entityId?: string;

  /** The description of the content list */
  description: string;

  /** Indicates whether the content list has children */
  hasChildren: boolean;

  /**Indicates whether the content list is seeded */
  isSeeded: boolean;

  /** The order of the item in the list */
  orderKey?: number;
}
