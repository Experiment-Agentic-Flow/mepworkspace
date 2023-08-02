interface DrawingsSelectionAll {
  type: DrawingsSelectionOptions.all;
}

interface DrawingsSelectionUnmanaged {
  type: DrawingsSelectionOptions.unmanaged;
}

interface DrawingsSelectionFolder {
  type: DrawingsSelectionOptions.folder;
  id: string;
  name: string;
}

export enum DrawingsSelectionOptions {
  all = 'all',
  unmanaged = 'unmanaged',
  folder = 'folder',
}

export type DrawingsSelection = DrawingsSelectionAll | DrawingsSelectionUnmanaged | DrawingsSelectionFolder;
