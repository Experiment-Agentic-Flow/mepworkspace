/** Parent node representing a model file in the tree view. */
export interface FileTreeNode {
  id: string;
  /** Display text shown in the tree view. */
  name: string;
  items: VersionTreeNode[];
}

/** Child node representing a specific version of a model file. */
export interface VersionTreeNode extends Omit<FileTreeNode, 'items'> {
  fileId: string;
  /** Bold prefix shown before the file name for multi-version child nodes (e.g. "V.2"). Omitted for single-version nodes. */
  versionPrefix?: string;
  isAdded: boolean;
  isDisabled: boolean;
  /** Tooltip text explaining why this version is disabled. */
  disableInfo?: string;
}

