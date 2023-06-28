import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectFileOrFolderItem, FILE_TYPE, FOLDER_TYPE } from '@hcworkspace/shared/estimating/drawings/model';
import { DxTreeViewModule } from 'devextreme-angular';
import { FoldersTreeViewComponent } from './folders-tree-view.component';

describe('TreeViewFoldersComponent', () => {
  let component: FoldersTreeViewComponent;
  let fixture: ComponentFixture<FoldersTreeViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FoldersTreeViewComponent],
      imports: [DxTreeViewModule],
      providers: [],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(FoldersTreeViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('ngOnChanges', () => {
    it('should refresh the tree selection when changes occur in folder or file', () => {
      createComponent();

      component.drawingsFilesOrFolders = [
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: undefined, type: FOLDER_TYPE, selected: false },
        { id: 'File_1_Id', name: 'File_1.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
        { id: 'File_2_Id', name: 'File_2.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
        { id: 'File_3_Id', name: 'File_3.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
      ] as ConnectFileOrFolderItem[];
      component.treeView = {
        instance: {
          selectItem: jasmine.createSpy('selectItem'),
          unselectItem: jasmine.createSpy('unselectItem'),
        },
      } as any;
      component.selectedFileIds = ['File_1_Id', 'File_2_Id'];

      component.ngOnChanges({
        selectedFileIds: new SimpleChange(null, component.selectedFileIds, true),
      });

      expect(component.treeView.instance.selectItem).toHaveBeenCalledWith('File_1_Id');
      expect(component.treeView.instance.selectItem).toHaveBeenCalledWith('File_2_Id');
      expect(component.treeView.instance.unselectItem).toHaveBeenCalledWith('File_3_Id');
    });

    it('should not select the file if already selected and not deselect the file if already deselected', () => {
      createComponent();

      component.drawingsFilesOrFolders = [
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: undefined, type: FOLDER_TYPE, selected: false },
        { id: 'File_1_Id', name: 'File_1.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
        { id: 'File_2_Id', name: 'File_2.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
        { id: 'File_3_Id', name: 'File_3.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
      ] as ConnectFileOrFolderItem[];
      component.treeView = {
        instance: {
          selectItem: jasmine.createSpy('selectItem'),
          unselectItem: jasmine.createSpy('unselectItem'),
        },
      } as any;
      component.selectedFileIds = ['File_1_Id', 'File_2_Id'];

      component.ngOnChanges({
        selectedFileIds: new SimpleChange(null, component.selectedFileIds, true),
      });

      expect(component.treeView.instance.selectItem).toHaveBeenCalledWith('File_1_Id');
      expect(component.treeView.instance.selectItem).not.toHaveBeenCalledWith('File_2_Id');
      expect(component.treeView.instance.unselectItem).not.toHaveBeenCalledWith('File_3_Id');
    });

    it('should do nothing if tree is not initialized', () => {
      createComponent();

      component.drawingsFilesOrFolders = [
        { id: 'Folder_1_Id', name: 'Folder_1', parentId: undefined, type: FOLDER_TYPE, selected: false },
        { id: 'File_1_Id', name: 'File_1.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
        { id: 'File_2_Id', name: 'File_2.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: false },
        { id: 'File_3_Id', name: 'File_3.pdf', parentId: 'Folder_1_Id', type: FILE_TYPE, selected: true },
      ] as ConnectFileOrFolderItem[];
      component.treeView = undefined;
      component.selectedFileIds = ['File_1_Id', 'File_2_Id'];

      expect(() => {
        component.ngOnChanges({
          selectedFileIds: new SimpleChange(null, component.selectedFileIds, true),
        });
      }).not.toThrow();
    });
  });

  describe('onItemClick', () => {
    it('should emit the current folder id on click', () => {
      createComponent();

      const onFolderIdActivatedEmit = spyOn(component.onFolderIdActivated, 'emit');
      const folderToEmit = { itemData: { id: 'Folder_id_to_emit' } as ConnectFileOrFolderItem };

      component.onItemClick(folderToEmit);

      expect(onFolderIdActivatedEmit).toHaveBeenCalledWith(folderToEmit.itemData.id);
    });
  });

  describe('onItemSelectionChanged', () => {
    it('should emit the selected folder', () => {
      createComponent();

      const onFolderSelectedEmit = spyOn(component.onFolderSelected, 'emit');
      const folderToEmit = { itemData: { id: 'Folder_id_to_emit', type: FOLDER_TYPE } as ConnectFileOrFolderItem };

      component.onItemSelectionChanged(folderToEmit);

      expect(onFolderSelectedEmit).toHaveBeenCalledWith(folderToEmit.itemData);
    });

    it('should not emit if selected item is a file', () => {
      createComponent();

      const onFolderSelectedEmit = spyOn(component.onFolderSelected, 'emit');
      const folderToEmit = { itemData: { id: 'Folder_id_to_emit', type: FILE_TYPE } as ConnectFileOrFolderItem };

      component.onItemSelectionChanged(folderToEmit);

      expect(onFolderSelectedEmit).not.toHaveBeenCalled();
    });
  });

  describe('onItemRendered', () => {
    it('should not display the files in tree view', () => {
      createComponent();

      const elementToNotDisplay = {
        itemElement: { parentElement: { style: { display: '' } } },
        itemData: { type: FILE_TYPE } as ConnectFileOrFolderItem,
      };

      component.onItemRendered(elementToNotDisplay);

      expect(elementToNotDisplay.itemElement.parentElement.style.display).toEqual('none');
    });

    it('should display the folders in tree view', () => {
      createComponent();

      const elementToNotDisplay = {
        itemElement: { parentElement: { style: { display: '' } } },
        itemData: { type: FOLDER_TYPE } as ConnectFileOrFolderItem,
      };

      component.onItemRendered(elementToNotDisplay);

      expect(elementToNotDisplay.itemElement.parentElement.style.display).not.toEqual('none');
    });
  });
});
