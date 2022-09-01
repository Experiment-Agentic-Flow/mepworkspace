import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { ConfirmationDialog, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AssemblyBuilderService } from '../../services/assembly-builder.service';

import { ManageFolderComponent } from '../manage-folder/manage-folder.component';
import { FolderTreeComponent } from './folder-tree.component';

describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;
  let assemblyBuilderService: AssemblyBuilderService;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    assemblyBuilderService = MockService(AssemblyBuilderService);
    spyOnAllFunctions(assemblyBuilderService);
    assemblyBuilderService.restoreFolderTreeSelection$ = new Subject<boolean>();

    const config: AssembliesConfig = <any>{};

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.folders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.selectedFolder$ = new Subject<AssemblyFolder>();

    TestBed.configureTestingModule({
      declarations: [
        FolderTreeComponent,
        MockComponent(MepToolbarComponent),
        MockComponent(ManageFolderComponent),
        MockDirective(SpinnerDirective),
      ],
      imports: [HttpClientTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      providers: [
        { provide: AssembliesConfig, useFactory: () => config },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() {} }) },
        {
          provide: AssemblyBuilderService,
          useValue: assemblyBuilderService,
        },
      ],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onSelectionChanged', () => {
    it('should call assembliesFacade selectedFolderChanged if is only one row selected', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const assembliesFolders: AssemblyFolder = <any>{ folderName: 'Folder 1' };

      component.onSelectionChanged(<any>{ selectedRowsData: [assembliesFolders] });
      fixture.detectChanges();

      expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledTimes(1);
    });

    it('should not call assembliesFacade selectedFolderChanged if is more than one row selected', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const assembliesFolders: AssemblyFolder[] = [<any>{ folderName: 'Folder 1' }, <any>{ folderName: 'Folder 2' }];

      component.onSelectionChanged(<any>{ selectedRowsData: assembliesFolders });
      fixture.detectChanges();

      expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledTimes(0);
    });
  });

  describe('isRowSelected', () => {
    [null, undefined].forEach((value) =>
      it('should return false when tree component is ${value}', () => {
        const fixture = TestBed.createComponent(FolderTreeComponent);
        component = fixture.componentInstance;

        const result = component.isRowSelected('', value);

        expect(result).toBeFalsy();
      })
    );

    it('should return false when tree component has no selected row key', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const treeMock = {
        isRowSelected() {
          return false;
        },
      };
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').and.returnValue(false);
      const result = component.isRowSelected('123', treeMock);

      expect(result).toBeFalsy();
      expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
    });

    it('should return false when tree component has no selected row key', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const treeMock = {
        isRowSelected() {
          return false;
        },
      };
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').withArgs('123456789').and.returnValue(true);
      const result = component.isRowSelected('123456789', treeMock);

      expect(result).toBeTruthy();
      expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
    });
  });
  describe('onRowCollapsed', () => {
    it('should select the parent node when the row is collapsed and selected node is not undefined', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [{ id: '123456' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: 'id123',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(true);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is the same  with collapsed node ', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [{ id: '11' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: '11',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(true);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).not.toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and collapsed node is not parent ', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [{ id: '11' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: '12331',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(false);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is undefined', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [undefined];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: 'id123',
      };

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('isParentForNode should return true when collapsedId is the same with parentId  ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const result = component.isParentForNode('123456789', '123456789');
      expect(result).toBeTruthy();
    });

    it('isParentForNode should return true when collapsedId is parent ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getNodeByKey() {
            return { data: { id: '123456789', parentId: '2' } };
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };

      const result = component.isParentForNode('123456789', '12345678922');
      expect(result).toBeTruthy();
    });

    it('isParentForNode should return false when collapsedId is not parent ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getNodeByKey() {
            return { data: { id: 'a111', parentId: null } };
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };

      const result = component.isParentForNode('123', '45');
      expect(result).toBeFalsy();
    });

    it('should call assembliesFacade unloadFolders', fakeAsync(() => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [{ id: '123456' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: 'id123',
      };
      spyOn(component, 'isParentForNode').and.returnValue(true);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();

      expect(assembliesFacade.unloadFolders).toHaveBeenCalledWith('id123');
    }));
  });

  it('onClosePopup should set isCreateFolderPopUpVisible to false', () => {
    const fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    component.isCreateFolderPopUpVisible = true;

    component.onClosePopup();

    expect(component.isCreateFolderPopUpVisible).toBeFalsy();
  });

  it('onRowExpanding should trigger a loadFolders action', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    const testFolderStructure = { id: '567', key: '123' };

    component.onRowExpanding(testFolderStructure);

    expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('123');
  });

  describe('onFolderAdded', () => {
    it('should set addToState to true if a folder is selected and open', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const newFolderDataMock = {
        topLevelFolder: false,
        folderName: 'New',
      };
      const selectedFolderDataMock = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };

      component.selectedFolder.next(selectedFolderDataMock);
      component.treeList = <any>{
        instance: <any>{
          isRowExpanded() {
            return true;
          },
        },
      };

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '123', true);
    });

    it('should set addToState to false if a folder is selected and closed', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const newFolderDataMock = {
        topLevelFolder: false,
        folderName: 'New',
      };
      const selectedFolderDataMock = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };

      component.selectedFolder.next(selectedFolderDataMock);
      component.treeList = <any>{
        instance: <any>{
          isRowExpanded() {
            return false;
          },
        },
      };

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '123', false);
    });

    it('should let addToState to undefined if a folder is not selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const newFolderDataMock = {
        topLevelFolder: true,
        folderName: 'New',
      };

      component.selectedFolder.next(undefined);

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '');
    });

    it('should call createFolder with folder name and empty when creating folder at root level', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const newFolderDataMock = {
        topLevelFolder: true,
        folderName: 'New',
      };

      component.selectedFolder.next(null);

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '');
    });

    it('should call createFolder with folder name and selected folder id when creating subfolder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const newFolderDataMock = {
        topLevelFolder: false,
        folderName: 'New',
      };
      const selectedFolderDataMock = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };

      component.selectedFolder.next(selectedFolderDataMock);
      component.treeList = <any>{
        instance: <any>{
          isRowExpanded() {
            return true;
          },
        },
      };

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '123', true);
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      component.setToolbarItems();

      expect(component.toolbarItems[1]).toEqual(
        jasmine.objectContaining({
          template: 'addAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[2]).toEqual(
        jasmine.objectContaining({
          htmlTemplateRef: component.searchPanel,
          location: 'before',
        })
      );
    });

    it('should call translate for add tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.addAssembliesFolder');
    });

    it('should set disabledItem$ to true when folder selected', () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.selectedFolder.next(mockFolder);
      fixture.detectChanges();

      let result;
      component.toolbarItems[0].disableItem$.subscribe((value) => (result = value));

      expect(result).toBeFalsy();
    });

    it('should set disabledItem$ to false when folder not selected', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.selectedFolder.next(null);
      fixture.detectChanges();

      let result;
      component.toolbarItems[0].disableItem$.subscribe((value) => (result = value));

      expect(result).toBeTruthy();
    });

    it('should call translate for delete enabled tooltip text', () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.selectedFolder.next(mockFolder);
      fixture.detectChanges();

      component.toolbarItems[0].tooltipText$.subscribe();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.deleteButtonTooltip');
    });

    it('should call translate for delete disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.selectedFolder.next(null);
      fixture.detectChanges();

      component.toolbarItems[0].tooltipText$.subscribe();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.deleteButtonDisabledTooltip');
    });

    it('should set isCreateFolderPopUpVisible to true when create item clicked', () => {
      component.isCreateFolderPopUpVisible = false;

      component.setToolbarItems();
      component.toolbarItems[1].itemClicked();

      expect(component.isCreateFolderPopUpVisible).toBeTruthy();
    });

    it('should call deleteSelectedFolder when item clicked', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const spyAssemblyDelete = spyOn(component, 'deleteSelectedFolder');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyAssemblyDelete).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call translate for no data text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      component.ngOnInit();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.noData');
    });

    it('should call loadFolders', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('');
    });

    it('should load folders', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockFolders = [
        { id: '123', folderName: 'Folder1', path: '/folder' },
        { id: '1234', folderName: 'Folder2', path: '/folder/drag' },
        { id: '12', folderName: 'Folder13', path: 'root/folder' },
      ] as AssemblyFolder[];
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(mockFolders);

      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.assembliesFoldersDataSource).not.toBeNull();
    });

    it('should call assemblyBuilderService.needToRestoreFolderTreeSelection with false after was set on true', () => {
      initializeComponent();

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({ id: '10' } as AssemblyFolder);
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next([{ id: '10' } as AssemblyFolder]);
      (assemblyBuilderService.restoreFolderTreeSelection$ as Subject<boolean>).next(true);

      expect(assemblyBuilderService.needToRestoreFolderTreeSelection).toHaveBeenCalledWith(false);
    });

    it('should not call assemblyBuilderService.needToRestoreFolderTreeSelection when needToRestoreAssembliesSelection was set on false', () => {
      initializeComponent();

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({ id: '10' } as AssemblyFolder);
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next([{ id: '10' } as AssemblyFolder]);
      (assemblyBuilderService.restoreFolderTreeSelection$ as Subject<boolean>).next(false);

      expect(assemblyBuilderService.needToRestoreFolderTreeSelection).not.toHaveBeenCalled();
    });

    it('should set folderIdsToExpand and selectedFolderId when restoreFolderTreeSelection was set on true', () => {
      initializeComponent();

      const folders = [
        { id: '1', parentId: 'null' },
        { id: '2', parentId: '1' },
        { id: '3', parentId: '2' },
        { id: '4', parentId: 'null' },
        { id: '5', parentId: '4' },
      ] as AssemblyFolder[];

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({
        id: '3',
        parentId: '2',
      } as AssemblyFolder);
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(folders);
      (assemblyBuilderService.restoreFolderTreeSelection$ as Subject<boolean>).next(true);

      expect(component.folderIdsToExpand).toEqual(['1', '2']);
      expect(component.selectedFolderId).toEqual('3');
    });
  });

  it('deleteSelectedFolderAction should call deleteFolder from assemblies facade', () => {
    const mockFolder = {
      id: '123',
      path: 'path',
      parentId: '789',
      folderName: 'Folder',
      hasItems: true,
    };
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    const fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    component.treeList = <any>{
      instance: <any>{
        deselectAll() {
          return true;
        },
      },
    };

    component.deleteSelectedFolderAction(mockFolder);

    expect(assembliesFacade.deleteFolder).toHaveBeenCalledWith('123');
  });

  describe('deleteSelectedFolder', () => {
    it('should call deleteConfirmation', async () => {
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({
        afterClosed$: of(false),
      });
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.deleteSelectedFolder(<any>'123456');

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should call deleteSelectedFolderAction pasing the folder id if confirmation is true', async () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const deleteSpy = spyOn(component, 'deleteSelectedFolderAction');

      component.deleteSelectedFolder(mockFolder);
      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalledWith(mockFolder);
    });

    it('should not call deleteSelectedFolderAction if confirmation is false ', async () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const deleteSpy = spyOn(component, 'deleteSelectedFolderAction');

      component.deleteSelectedFolder(mockFolder);
      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  it('deleteSelectedFolderAction should call deleteFolder from assemblies facade', () => {
    const mockFolder = {
      id: '123',
      path: 'path',
      parentId: '789',
      folderName: 'Folder',
      hasItems: true,
    };
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    const fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    component.treeList = <any>{
      instance: <any>{
        deselectAll() {
          return true;
        },
      },
    };

    component.deleteSelectedFolderAction(mockFolder);

    expect(assembliesFacade.deleteFolder).toHaveBeenCalledWith('123');
  });

  describe('onContentReady', () => {
    it('should remove loading spinner when content is ready', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      const component = fixture.componentInstance;
      component.isSpinnerVisible = true;

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [{ id: '11' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };

      component.onContentReady();

      expect(component.isSpinnerVisible).toBeFalsy();
    });
  });
});
