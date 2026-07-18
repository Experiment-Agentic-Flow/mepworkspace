import { Observable } from 'rxjs';
export interface FileOrFolderSelectionDisabledInfo {
  disabled: boolean;
  disabledReason?: string;
}

export type ConnectFileOrFolderItem = {
  id: string;
  name: string;
  parentId: string;
  type: typeof FILE_TYPE | typeof FOLDER_TYPE;
  selected: boolean;
  isAdded: boolean;
  icon: string;
  expanded: boolean;
  /** Trimble Connect version identifier (FSObject.vid) */
  versionId?: string;
  /** Trimble Connect revision number (FSObject.rv) */
  revision?: number;
  selectionDisabled$?: Observable<FileOrFolderSelectionDisabledInfo>;
};

export const FILE_TYPE = 'FILE';

export const FOLDER_TYPE = 'FOLDER';

export const ACCEPTED_FILE_EXTENSIONS = ['pdf', 'png', 'tiff', 'tif'];
