import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { ConnectFileVersion } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

/** Extends a file/folder item with an optional versions array populated after version API calls.
 *  ConnectFileVersion[] is used directly — no intermediate mapping type needed. */
export type FileWithVersions = ConnectFileOrFolderItem & {
  /** Present when the file has more than one version in TC */
  versions?: ConnectFileVersion[];
  /** Lazy, cached observable (shareReplay(1)) that resolves the file with versions populated.
   *  Fires the getFileVersions API call only on first subscription; subsequent subscribers
   *  (e.g. re-selecting the same folder) receive the cached result with no new network request. */
  versionsLoaded$?: Observable<FileWithVersions>;
};

/** Discriminates the three kinds of nodes rendered in the DX tree. */
export type NodeType = 'file-parent' | 'file-leaf' | 'version';

/**
 * Represents one node in the DevExtreme tree view.
 * - file-parent: a file with multiple versions (has child items[])
 * - file-leaf:   a file with only one version (directly selectable)
 * - version:     a child version node under a file-parent
 */
export interface FileTreeNode {
  id: string;
  text: string;
  nodeType: NodeType;
  file?: FileWithVersions;           // set on file-parent and file-leaf nodes
  parentFile?: FileWithVersions;     // set on version nodes — back-reference to the owning file
  version?: ConnectFileVersion;      // set on version nodes — the full TC version data
  items?: FileTreeNode[];            // child version nodes, only present on file-parent
}
