import { ConnectFileOrFolderItem, FILE_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { FSObject } from 'trimble-connect-sdk';

export function mapToConnectFileOrFolderItems(
  filesAndFolders: FSObject[],
  selectedProjectRootId: string,
  addedConnectFileIds: string[]
): ConnectFileOrFolderItem[] {
  return filesAndFolders.map((fileOrFolder) => {
    return {
      id: fileOrFolder.id,
      name: fileOrFolder.nm,
      parentId: fileOrFolder.pid === selectedProjectRootId ? undefined : fileOrFolder.pid,
      type: fileOrFolder.tp as ConnectFileOrFolderItem['type'],
      selected: false,
      icon: './assets/shared/images/folder-closed.svg',
      expanded: false,
      isAdded: addedConnectFileIds.includes(fileOrFolder.id),
    };
  });
}

export function excludeFilesAndEmptyFoldersAndSortByName(allFoldersAndFiles: ConnectFileOrFolderItem[]) {
  const filteredFolderItems: ConnectFileOrFolderItem[] = [];

  for (let fileFolderItem of allFoldersAndFiles) {
    if (fileFolderItem.type !== FILE_TYPE) {
      continue;
    }

    addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, fileFolderItem);
    filteredFolderItems.push(fileFolderItem);
  }

  return filteredFolderItems.sort((a, b) => {
    return a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });
}

function addParentFolderRecursive(
  allFoldersAndFiles: ConnectFileOrFolderItem[],
  filteredFolderItems: ConnectFileOrFolderItem[],
  fileOrFolder: ConnectFileOrFolderItem
) {
  if (!fileOrFolder?.parentId || filteredFolderItems.some((item) => item.id === fileOrFolder.parentId)) {
    return;
  }

  const parentFolder = allFoldersAndFiles.find((item) => item.id === fileOrFolder.parentId);

  filteredFolderItems.push(parentFolder);
  addParentFolderRecursive(allFoldersAndFiles, filteredFolderItems, parentFolder);
}
