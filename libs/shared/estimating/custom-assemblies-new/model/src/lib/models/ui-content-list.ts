export interface UiContentList {
  /** The unique identifier of the content list */
  id: string;

  /** The parent identifier of the content list */
  parentId: string;

  /** The description of the content list */
  description: string;

  /** Indicates whether the content list has children */
  hasChildren: boolean;

  /** The industry of the list */
  industry: string;
}
