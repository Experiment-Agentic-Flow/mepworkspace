import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ManageFolderComponent } from '../manage-folder/manage-folder.component';
import { FolderTreeComponent } from './folder-tree.component';

describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;
  let assembliesFacade: AssembliesFacade;
  let mepDialogService: MepDialogService;

  beforeEach(() => {
    const config: AssembliesConfig = <any>{};

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.folders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.selectedRootFolderId$ = new Subject<string>();
    assembliesFacade.selectedFolder$ = new Subject<AssemblyFolder>();
    assembliesFacade.selectedAssembly$ = new Subject<Assembly>();
    assembliesFacade.expandedFoldersKeys$ = new Subject<string[]>();
    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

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
        { provide: MepDialogService, useValue: mepDialogService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onSelectionChanged', () => {
    it('should call assembliesFacade selectedFolderChanged if is only one row selected', () => {
      initializeComponent();

      const assembliesFolders: AssemblyFolder = <any>{ folderName: 'Folder 1' };

      component.onSelectionChanged(<any>{
        selectedRowsData: [assembliesFolders],
        selectedRowKeys: [],
        component: { navigateToRow(key) {} },
      });
      fixture.detectChanges();

      expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledTimes(1);
    });

    it('should not call assembliesFacade selectedFolderChanged if is more than one row selected', () => {
      initializeComponent();

      const assembliesFolders: AssemblyFolder[] = [<any>{ folderName: 'Folder 1' }, <any>{ folderName: 'Folder 2' }];

      component.onSelectionChanged(<any>{ selectedRowsData: assembliesFolders });

      expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledTimes(0);
    });
  });

  describe('onCellClick', () => {
    [
      { selected: true, ctrlOn: true, stopPropagationCalledTimes: 1 },
      { selected: true, ctrlOn: false, stopPropagationCalledTimes: 0 },
      { selected: false, ctrlOn: true, stopPropagationCalledTimes: 0 },
    ].forEach((testData) => {
      it(`when clicked row selected=${testData.selected} and CTRLKyePressed=${testData.ctrlOn}, stopImmediatePropagation calls=${testData.stopPropagationCalledTimes}`, () => {
        initializeComponent();

        const eventStub = {
          row: { isSelected: testData.selected },
          event: {
            ctrlKey: testData.ctrlOn,
            stopImmediatePropagation() {},
          },
        } as any;
        const stopImmediatePropagationSpy = spyOn(eventStub.event, 'stopImmediatePropagation');

        component.onCellClick(eventStub);

        expect(stopImmediatePropagationSpy).toHaveBeenCalledTimes(testData.stopPropagationCalledTimes);
      });
    });
  });

  describe('isRowSelected', () => {
    [null, undefined].forEach((value) =>
      it('should return false when tree component is ${value}', () => {
        initializeComponent();

        const result = component.isRowSelected('', value);

        expect(result).toBeFalsy();
      })
    );

    it('should return false when tree component has no selected row key', () => {
      initializeComponent();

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
      initializeComponent();

      const treeMock = {
        isRowSelected(rowId: string) {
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
      initializeComponent();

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

      flush();
      expect(component.treeList.instance.selectRows).toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is the same  with collapsed node ', fakeAsync(() => {
      initializeComponent();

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

      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).not.toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and collapsed node is not parent ', fakeAsync(() => {
      initializeComponent();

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

      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is undefined', fakeAsync(() => {
      initializeComponent();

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

      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('isParentForNode should return true when collapsedId is the same with parentId  ', () => {
      initializeComponent();

      const result = component.isParentForNode('123456789', '123456789');
      expect(result).toBeTruthy();
    });

    it('isParentForNode should return true when collapsedId is parent ', () => {
      initializeComponent();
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
      initializeComponent();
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

    it('onRowCollapsed should trigger a removeExpandedFolderKey action', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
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
      const testFolderStructure = { id: '567', key: '123' };

      component.onRowCollapsed(testFolderStructure);

      expect(assembliesFacade.removeExpandedFolderKey).toHaveBeenCalledWith('123');
    });
  });

  describe('onClosePopup', () => {
    it('should set isManageFolderPopUpVisible to false', () => {
      initializeComponent();
      component.isManageFolderPopUpVisible = true;

      component.onClosePopup();

      expect(component.isManageFolderPopUpVisible).toBeFalsy();
    });

    it('should set isEditFolder to false', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.isEditFolder = true;

      component.onClosePopup();

      expect(component.isEditFolder).toBeFalsy();
    });
  });

  describe('onRowExpanding', () => {
    it('should trigger loadFolders and addExpandedFolderKey actions if the expanded folder is not a root folder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      const folders = [
        { id: '1', folderName: 'Electrical', parentId: null },
        { id: '2', folderName: 'Mechanical', parentId: null },
        { id: '567', folderName: '123', parentId: '1' }
      ] as AssemblyFolder[];
      component.folders = folders;
      fixture.detectChanges();
      const testFolderStructure = { key: '123' };

      component.onRowExpanding(testFolderStructure);

      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('123');
      expect(assembliesFacade.addExpandedFolderKey).toHaveBeenCalledWith('123');
    });

    it('should not trigger loadFolders and addExpandedFolderKey actions if the expanded folder is a root folder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      const rootFolders = [
        { id: '1', folderName: 'Electrical', parentId: null },
        { id: '2', folderName: 'Mechanical', parentId: null },
      ] as AssemblyFolder[];
      component.folders = rootFolders;
      fixture.detectChanges();
      const testFolderStructure = { key: '1' };

      component.onRowExpanding(testFolderStructure);

      expect(assembliesFacade.loadFolders).not.toHaveBeenCalled();
      expect(assembliesFacade.addExpandedFolderKey).not.toHaveBeenCalled();
    });
  });

  describe('onFolderAdded', () => {
    it('should set addToState to true if a folder is selected and open', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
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
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(selectedFolderDataMock);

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
      initializeComponent();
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
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(selectedFolderDataMock);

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
      initializeComponent();
      const newFolderDataMock = {
        topLevelFolder: true,
        folderName: 'New',
      };

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '');
    });

    it('should call createFolder with folder name and root value when creating folder at root level', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      const newFolderDataMock = {
        topLevelFolder: true,
        folderName: 'New',
      };
      component.rootValue = '1';

      component.onFolderAdded(newFolderDataMock);

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '1');
    });

    it('should call createFolder with folder name and selected folder id when creating subfolder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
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
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(selectedFolderDataMock);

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
      initializeComponent();

      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[1]).toEqual(
        jasmine.objectContaining({
          template: 'addAction',
          location: 'after',
        })
      );
      expect(component.toolbarItems[2]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
        })
      );
    });

    it('should call translate for add tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      initializeComponent();

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.addAssembliesFolder');
    });
    [0, 2].forEach((value) => {
      it('should set disabledItem$ to true when folder selected', () => {
        const mockFolder = {
          id: '123',
          path: 'path',
          parentId: '789',
          folderName: 'Folder',
          hasItems: true,
        };
        initializeComponent();
        (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockFolder);

        let result;
        component.toolbarItems[value].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeFalsy();
      });

      it('should set disabledItem$ to false when folder not selected', () => {
        initializeComponent();

        let result;
        component.toolbarItems[value].disableItem$.subscribe((value) => (result = value));
        (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

        expect(result).toBeTruthy();
      });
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
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockFolder);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.deleteButtonTooltip');
    });

    it('should call translate for delete disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.deleteButtonDisabledTooltip');
    });

    it('should call translate for edit enabled tooltip text', () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      initializeComponent();

      component.toolbarItems[2].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockFolder);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.editAssembliesFolderTooltip');
    });

    it('should call translate for edit disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      initializeComponent();

      component.toolbarItems[2].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.selectAssembliesFolderToEditTooltip');
    });

    it('should set isManageFolderPopUpVisible to true when create item clicked', () => {
      initializeComponent();

      component.isManageFolderPopUpVisible = false;

      component.setToolbarItems();
      component.toolbarItems[1].itemClicked();

      expect(component.isManageFolderPopUpVisible).toBeTruthy();
    });

    it('should call deleteSelectedFolder when item clicked', () => {
      initializeComponent();
      const spyAssemblyDelete = spyOn(component, 'deleteSelectedFolder');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyAssemblyDelete).toHaveBeenCalled();
    });

    it('should call editFolder when item clicked', () => {
      initializeComponent();
      const spyEditFolder = spyOn(component, 'editFolder');

      component.setToolbarItems();
      component.toolbarItems[2].itemClicked();

      expect(spyEditFolder).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call translate for no data text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');
      initializeComponent();

      expect(translateSpy).toHaveBeenCalledWith('assemblies.assembliesFoldersTree.noData');
    });

    it(`should call loadFolders when selectedRootFolderId$ emits and no folders are loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      component.treeList = <any>{
        instance: <any>{
          clearSelection() {
          },
        },
      };

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');

      expect(component.rootValue).toEqual('2');
      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('2');
    });

    it(`should call loadFolders when selectedRootFolderId$ emits and the folders have not been previously loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      component.treeList = <any>{
        instance: <any>{
          clearSelection() {
          },
        },
      };
        const folders = [
        { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
        { id: '2', folderName: 'mechanical', path: 'customer/assemblies' },
        { id: '3', folderName: 'hvac', path: 'customer/assemblies' },
      ] as AssemblyFolder[];
      component.folders = folders;

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');

      expect(component.rootValue).toEqual('2');
      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('2');
    });

    it(`should not call loadFolders when selectedRootFolderId$ emits and the folders have been previously loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      component.treeList = <any>{
        instance: <any>{
          clearSelection() {
          },
        },
      };
        const folders = [
        { id: '3', folderName: 'folder', parentId: '2'},
      ] as AssemblyFolder[];
      component.folders = folders;

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');

      expect(component.rootValue).toEqual('2');
      expect(assembliesFacade.loadFolders).not.toHaveBeenCalled();
    });

    it(`should NOT call loadFolders when rootValue is set`, () => {
      const mockFolders = [
        { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
        { id: '2', folderName: 'mechanical', path: 'customer/assemblies' },
        { id: '3', folderName: 'hvac', path: 'customer/assemblies' },
      ] as AssemblyFolder[];

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      component.rootValue = '1';
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(mockFolders);

      expect(assembliesFacade.loadFolders).not.toHaveBeenCalled();
    });

    it('should set folder tree data source', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockFolders = [
        { id: '1', folderName: 'Folder1', parentId: null },
        { id: '12', folderName: 'Folder2', parentId: '1' },
        { id: '123', folderName: 'Folder3', parentId: '12' },
      ] as AssemblyFolder[];
      const expectedFolderTreeSource = [
        { id: '12', folderName: 'Folder2', parentId: '1' },
        { id: '123', folderName: 'Folder3', parentId: '12' },
      ] as AssemblyFolder[];

      initializeComponent();
      component.rootValue = '1';
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(mockFolders);

      expect(component.assembliesFoldersDataSource).toBeDefined();
      expect(component.assembliesFoldersDataSource).not.toBeNull();
      expect((component.assembliesFoldersDataSource as DataSource).store().key()).toEqual('id');
      const items = [];
      (component.assembliesFoldersDataSource as DataSource)
        .store()
        .load()
        .then((rows) => items.push(...rows));
      expect(items).toEqual(expectedFolderTreeSource);
    });

    it('should set selectedFolder if there is a folder selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockSelectedFolder = { id: '1', folderName: 'Folder1', parentId: 'pId' } as AssemblyFolder;
      initializeComponent();

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockSelectedFolder);

      expect(component.selectedFolder).toEqual(mockSelectedFolder);
    });

    it('should not set selectedFolder if there is no folder selected', () => {
      initializeComponent();
      const initialSelectedFolder = { id: 'testFolder', path: '' } as AssemblyFolder;
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(initialSelectedFolder);

      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(component.selectedFolder.id).toEqual(initialSelectedFolder.id);
    });

    it('should set selectedAssemblyId if there is an assembly selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockSelectedAssembly = { id: '1' } as Assembly;
      initializeComponent();

      (assembliesFacade.selectedAssembly$ as Subject<Assembly>).next(mockSelectedAssembly);

      expect(component.selectedAssemblyId).toEqual(mockSelectedAssembly.id);
    });

    it('should not set selectedAssemblyId if there is no assembly selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();

      (assembliesFacade.selectedAssembly$ as Subject<Assembly>).next(null);

      expect(component.selectedAssemblyId).toBeFalsy();
    });

    it('should set folderIdsToExpand from assembliesFacade.expandedFoldersKeys', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockExpandedFoldersKeys = ['1', '2', '3'];
      initializeComponent();

      (assembliesFacade.expandedFoldersKeys$ as Subject<string[]>).next(mockExpandedFoldersKeys);

      expect(component.folderIdsToExpand).toEqual(mockExpandedFoldersKeys);
    });
  });

  describe('deleteSelectedFolderAction', () => {
    it('should call deleteFolder from assemblies facade', () => {
      const mockFolder = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      const assembliesFacade = TestBed.inject(AssembliesFacade);

      initializeComponent();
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
  });

  describe('deleteSelectedFolder', () => {
    it('should call deleteConfirmation', async () => {
      const deleteSpy = spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });
      initializeComponent();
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
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      initializeComponent();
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
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });
      initializeComponent();
      const deleteSpy = spyOn(component, 'deleteSelectedFolderAction');

      component.deleteSelectedFolder(mockFolder);
      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should correctly configure the delete dialog', async () => {
      spyOn(mepDialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

      initializeComponent();
      component.deleteSelectedFolder(<any>'123456');
      await fixture.whenStable();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        message: 'en.assemblies.assembliesFoldersTree.permanentlyDeleteFolder',
        primaryButtonText: 'en.assemblies.deleteConfirmButtonText',
        secondaryButtonText: 'en.assemblies.deleteCancelButtonText',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });
  });

  describe('onContentReady', () => {
    it('should remove loading spinner when content is ready', () => {
      initializeComponent();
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

  describe('onDragEnd', () => {
    it('should set the selectedFolder with the dragged folder if the dragged folder was not selected', () => {
      initializeComponent();

      const folder = {
        id: '2',
      } as AssemblyFolder;
      let refreshSpy = jasmine.createSpy('refresh');
      component.treeList = {
        instance: {
          refresh: refreshSpy,
        } as any,
      } as any;

      let eventObject = { cancel: false, itemData: folder };
      component.onDragEnd(eventObject);

      expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledWith(folder);
      expect(refreshSpy).toHaveBeenCalled();
    });

    it('should not set the selectedFolder with the dragged folder if the dragged folder was already selected', () => {
      assembliesFacade.selectedFolder$ = of({ id: '1', path: '' } as AssemblyFolder);
      initializeComponent();
      const folder = {
        id: '1',
      } as AssemblyFolder;

      let refreshSpy = jasmine.createSpy('refresh');
      component.treeList = {
        instance: {
          refresh: refreshSpy,
        } as any,
      } as any;

      let eventObject = { cancel: false, itemData: folder };
      component.onDragEnd(eventObject);

      expect(assembliesFacade.selectedFolderChanged).not.toHaveBeenCalled();
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('onDragChange', () => {
    it('should not allow to drag an assembly in between folders', () => {
      initializeComponent();
      component.selectedAssemblyId = 'id';
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'id',
        },
      };
      component.onDragChange(eventObject);

      expect(eventObject.cancel).toBeTrue();
    });

    it('should allow to drag a folders in between folders', () => {
      initializeComponent();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'id',
        },
      };
      component.onDragChange(eventObject);

      expect(eventObject.cancel).toBeFalse();
    });
  });

  describe('onAdd', () => {
    it("should not allow to drag an assembly into the assembly's current folder", () => {
      initializeComponent();
      component.selectedAssemblyId = 'id';
      component.selectedFolder = { id: 'destFolderId' } as AssemblyFolder;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'destFolderId' } }, { data: { id: 'otherFolder' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'id',
        },
        toIndex: 0,
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTrue();
    });

    it('should not allow to drag an assembly somewhere else than into a folder', () => {
      initializeComponent();
      component.selectedAssemblyId = 'id';
      component.selectedFolder = { id: 'destFolderId' } as AssemblyFolder;
      const componentStub = {
        getVisibleRows() {
          return [];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'id',
        },
        toIndex: 0,
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTrue();
    });

    it("should move a dragged assembly into the destination folder when this folder is not the assembly's current folder ", () => {
      initializeComponent();
      component.selectedAssemblyId = '12323';
      component.selectedFolder = { id: 'selectedFolder' } as AssemblyFolder;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'destinationFolder' } }, { data: { id: 'selectedFolder' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      const assemblyItem = { id: '12323' } as Assembly;
      const eventObject = { toComponent: componentStub, itemData: assemblyItem, fromIndex: 1, toIndex: 0 };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveAssembly).toHaveBeenCalledOnceWith('12323', 'destinationFolder');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should move a dragged folder into another folder', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      component.treeList = {
        instance: {
          expandRow: jasmine.createSpy('expandRow').and.returnValue('id'),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'pId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenCalledOnceWith('folderId', 'name', 'id');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(component.treeList.instance.expandRow).toHaveBeenCalled();
    });

    it('should not allow to drag a folder into itself', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'folderId' } }];
        },
      };
      spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
        },
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(eventObject.cancel).toBeTrue();
    });

    it('should not allow to drag a folder into its current parent folder', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId' } }];
        },
      };
      spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
        },
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(eventObject.cancel).toBeTrue();
    });

    it('should allow to drag a folder on top of all folders in the tree, to index 0', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenCalledOnceWith('folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder to the bottom line, move it on root level', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 3,
      };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenCalledOnceWith('folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder in between 2 folders, move it on root level', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenCalledOnceWith('folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder in between 2 subfolders, move it into the parent of the subfolders', () => {
      initializeComponent();
      component.selectedFolder = { id: 'folderId' } as AssemblyFolder;
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jasmine.createSpy('expandRow').and.returnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'pId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenCalledOnceWith('folderId', 'name', 'pId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should only drop an assembly or a folder', () => {
      initializeComponent();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next({ id: 'fId' } as AssemblyFolder);
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'pId' } }];
        },
      };
      const getVisibleRowsSpy = spyOn(componentStub, 'getVisibleRows').and.callThrough();
      let eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'folderId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(assembliesFacade.moveAssembly).not.toHaveBeenCalled();
      expect(assembliesFacade.moveFolder).not.toHaveBeenCalled();
    });
  });

  describe('editFolder', () => {
    it('should set isEditFolder to true', () => {
      const selectedFolderDataMock = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      initializeComponent();
      component.isEditFolder = false;
      component.selectedFolder = selectedFolderDataMock;

      component.editFolder();

      expect(component.isEditFolder).toBeTruthy();
    });

    it('should set isManageFolderPopUpVisible to true', () => {
      const selectedFolderDataMock = {
        id: '123',
        path: 'path',
        parentId: '789',
        folderName: 'Folder',
        hasItems: true,
      };
      initializeComponent();
      component.isManageFolderPopUpVisible = false;
      component.selectedFolder = selectedFolderDataMock;

      component.editFolder();

      expect(component.isManageFolderPopUpVisible).toBeTruthy();
    });
  });

  describe('configureTree', () => {
    it('should set rowDragging properties', () => {
      initializeComponent();

      component.dragAndDropGroup = 'testGroup';
      component.configureTree();

      expect(component.treeList.rowDragging.group).toEqual('testGroup');
      expect(typeof component.treeList.rowDragging.onAdd).toEqual('function');
      expect(typeof component.treeList.rowDragging.onDragEnd).toEqual('function');
      expect(typeof component.treeList.rowDragging.onDragChange).toEqual('function');
    });
  });

  describe('onFolderEdited', () => {
    it('should call editFolder with selected folder and new folder name', () => {
      initializeComponent();
      const folderDataMock = {
        folderName: 'name',
      } as AssemblyFolder;
      component.selectedFolder = folderDataMock;

      component.onFolderEdited('new');

      expect(assembliesFacade.editFolder).toHaveBeenCalledWith(component.selectedFolder, 'new');
    });
  });
});
