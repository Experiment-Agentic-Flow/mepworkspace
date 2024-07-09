/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { convertFileForlderItemsToTreeViewItems, convertFileOrFolderItemToTreeView, convertTreeViewItemsToFileForlderItems, convertTreeViewItemToFileOrFolder, getTreeViewItem } from './file-folder.utils';
import { FileOrFolder } from '../../../feature/src/lib/models/fileOrFolder';
import { FittingTreeView } from '../../../feature/src/lib/models/fitting-tree-view-vm';
import { of, take } from 'rxjs';

describe('FileFolder Utils', () => {
    it('should convert file or folder items to tree view items', () => {
        const fileOrFolderItems = [{
            fullPath: '1',
            label: 'label1',
            isFolder: true,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            fileOrDirectory: [
              {
                fullPath: '1_1',
                label: 'label1_1',
                isFolder: false,
                scheduleID: '123',
                image: 'image1',
                fittingIDNumber: '123',
                fittingEntryID: 1,
                manufacturerName: 'manufacturer1',
                fileOrDirectory: [],
              },
            ],
          }] as FileOrFolder[];
        const items = convertFileForlderItemsToTreeViewItems(of(fileOrFolderItems));
        items.pipe(take(1)).subscribe(items => {
          expect(items).toHaveLength(fileOrFolderItems.length);
        });
      });

      it('should convert a file or folder item to a tree view item', () => {
        const fileOrFolderItem = {
            fullPath: '1',
            label: 'label1',
            isFolder: true,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            fileOrDirectory: [
              {
                fullPath: '1_1',
                label: 'label1_1',
                isFolder: false,
                scheduleID: '123',
                image: 'image1',
                fittingIDNumber: '123',
                fittingEntryID: 1,
                manufacturerName: 'manufacturer1',
                fileOrDirectory: [],
              },
            ],
          } as FileOrFolder;
        const item = convertFileOrFolderItemToTreeView(fileOrFolderItem);
        expect(item).toBeInstanceOf(FittingTreeView);
      });

  it('should convert tree view items to file or folder items', () => {
    const treeViewItems = [{
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      }] as FittingTreeView[];
    const items = convertTreeViewItemsToFileForlderItems(treeViewItems);
    expect(items).toHaveLength(treeViewItems.length);
    expect(items[0]).toBeInstanceOf(FileOrFolder);
  });

  it('should convert a tree view item to a file or folder item', () => {
    const treeViewItem ={
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      } as FittingTreeView;
    const item = convertTreeViewItemToFileOrFolder(treeViewItem);
    expect(item).toBeInstanceOf(FileOrFolder);
  });

  it('should get tree view item based on path', () => {
    const treeViewItems = [{
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      }] as FittingTreeView[];
      const item = getTreeViewItem(treeViewItems, '1_1');
      expect(item).toEqual(treeViewItems[0].items![0]);
  }
  );

  it('should return null if tree view item is not found', () => { 
    const treeViewItems = [{
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      }] as FittingTreeView[];
      const item = getTreeViewItem(treeViewItems, '2');
      expect(item).toBeNull();
  }
  );
});