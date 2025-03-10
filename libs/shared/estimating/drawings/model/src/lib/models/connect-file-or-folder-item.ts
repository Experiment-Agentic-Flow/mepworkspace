export type ConnectFileOrFolderItem = {
  id: string;
  name: string;
  parentId: string;
  type: typeof FILE_TYPE | typeof FOLDER_TYPE;
  selected: boolean;
  isAdded: boolean;
  icon: string;
  expanded: boolean;
  disableSelection?: boolean;
};

export const FILE_TYPE = 'FILE';

export const FOLDER_TYPE = 'FOLDER';

export const ACCEPTED_FILE_EXTENSIONS = ['pdf', 'png', 'tiff', 'tif'];
