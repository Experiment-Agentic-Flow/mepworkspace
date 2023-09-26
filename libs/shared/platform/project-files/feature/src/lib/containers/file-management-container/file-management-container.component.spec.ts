import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileManagementContainerComponent } from './file-management-container.component';
import { MockComponent } from 'ng-mocks';
import { FoldersTreeViewComponent } from '../../components/folders-tree-view/folders-tree-view.component';
import { FileListComponent } from '../../components/file-list/file-list.component';

describe('FileManagementContainerComponent', () => {
  let component: FileManagementContainerComponent;
  let fixture: ComponentFixture<FileManagementContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        FileManagementContainerComponent,
        MockComponent(FoldersTreeViewComponent),
        MockComponent(FileListComponent),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileManagementContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onFolderIdActivated with folderId on activateFolder', () => {
    const folderId = 'folder-id';
    spyOn(component.onFolderIdActivated, 'emit');

    component.activateFolder(folderId);

    expect(component.onFolderIdActivated.emit).toHaveBeenCalledWith(folderId);
  });

  it('should emit onFolderSelected with folder on onFolderSelectionChanged', () => {
    const folder = { id: 'folder-id', name: 'folder-name' } as any;
    spyOn(component.onFolderSelected, 'emit');

    component.onFolderSelectionChanged(folder);

    expect(component.onFolderSelected.emit).toHaveBeenCalledWith(folder);
  });

  it(`should emit toggleActiveFilesSelection on toggleAllActiveFilesSelection`, () => {
    spyOn(component.toggleActiveFilesSelection, 'emit');

    component.toggleAllActiveFilesSelection();

    expect(component.toggleActiveFilesSelection.emit).toHaveBeenCalled();
  });

  it(`should emit onFileSelectionChanged with file on fileSelectionChanged`, () => {
    const file = { id: 'file-id', name: 'file-name' } as any;
    spyOn(component.onFileSelectionChanged, 'emit');

    component.fileSelectionChanged(file);

    expect(component.onFileSelectionChanged.emit).toHaveBeenCalledWith(file);
  });
});
