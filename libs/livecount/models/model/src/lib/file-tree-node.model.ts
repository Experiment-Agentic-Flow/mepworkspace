/** Parent node representing a model file in the tree view. */
export interface FileTreeNode {
  id: string;
  /** Display text shown in the tree view. */
  description: string;
  items: VersionTreeNode[];
}

/** Child node representing a specific version of a model file. */
export interface VersionTreeNode extends Omit<FileTreeNode, 'items'> {
  fileId: string;
  /**
   * Raw version name used for model versioning logic.
   * Differs from `description` which may include a formatted suffix (e.g. "v{revision}")
   * when rendered as a child node, or match the file name when rendered flat for single-version files.
   */
  versionName: string;
  isAdded: boolean;
  isDisabled: boolean;
  /** Tooltip text explaining why this version is disabled. */
  disableInfo?: string;
}

