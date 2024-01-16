import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Assembly, AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, TranslocoTestingModule, ProviderScope } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { FolderTreeComponent } from './folder-tree.component';
import { FormsModule } from '@angular/forms';
import { editFolder } from 'libs/shared/estimating/custom-assemblies/data-access/src/lib/+state/assemblies.actions';

@Directive({
  selector: '[mepSpinner]',
  standalone: true
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
  @Input() mepSpinnerPosition;
}
@Directive({
  selector: '[dxTemplate]',
  standalone: true
})
class DxTemplateStubDirective {
  @Input() dxTemplateOf: any;
}

describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;
  let assembliesFacade: AssembliesFacade;
  let mepDialogService: MepDialogService;

  beforeEach(() => {
    const config: AssembliesConfig = <any>{};

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.folders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.selectedRootFolderId$ = new Subject<string>();
    assembliesFacade.selectedFolder$ = new Subject<AssemblyFolder>();
    assembliesFacade.selectedAssembly$ = new Subject<Assembly>();
    assembliesFacade.expandedFoldersKeys$ = new Subject<string[]>();

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key: string, params: any, scope: ProviderScope) {
        return of(key);
      },
      translate(key) {
        return 'en.'+ key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },

      langChanges$: of(),
    };

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TranslocoTestingModule,
        FolderTreeComponent,
      ],
      providers: [
        { provide: AssembliesConfig, useFactory: () => config },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: MepDialogService, useValue: mepDialogService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    TestBed.overrideComponent(FolderTreeComponent, {
      set: {
        imports: [ 
          DxTemplateStubDirective,
          MepSpinnerDirectiveStub
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onSelectionChanged', () => {
    [
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ id: '123', folderName: 'Folder 1' } as AssemblyFolder],
        shouldBeCalledTimes: 1,
      },
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ id: '1234', folderName: 'Folder 1' } as AssemblyFolder],
        shouldBeCalledTimes: 0,
      },
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ folderName: 'Folder 1' } as AssemblyFolder, { folderName: 'Folder 2' } as AssemblyFolder],
        shouldBeCalledTimes: 0,
      },
    ].forEach((testData) => {
      it(`should ${
        testData.shouldBeCalledTimes === 0 ? 'not ' : ''
      }call assembliesFacade selectedFolderChanged, depending if is only one row selected and the folder is currently the selected one`, () => {
        jest.spyOn(assembliesFacade, 'selectedFolderChanged');

        initializeComponent();

        component.selectedFolder = testData.selectedFolder as AssemblyFolder;

        component.onSelectionChanged({
          selectedRowsData: testData.newFolder,
          selectedRowKeys: [],
          component: { navigateToRow(key) {} },
        } as any);
        fixture.detectChanges();

        expect(assembliesFacade.selectedFolderChanged).toHaveBeenCalledTimes(testData.shouldBeCalledTimes);
      });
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
        const stopImmediatePropagationSpy = jest.spyOn(eventStub.event, 'stopImmediatePropagation');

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
      const spyOnGetSelectedRowKeys = jest.spyOn(treeMock, 'isRowSelected').mockReturnValue(false);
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
      const spyOnGetSelectedRowKeys = jest.spyOn(treeMock, 'isRowSelected').mockReturnValue(true);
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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
      const spyOnOIsParentForNode = jest.spyOn(component, 'isParentForNode').mockReturnValue(true);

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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
      const spyOnOIsParentForNode = jest.spyOn(component, 'isParentForNode').mockReturnValue(true);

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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
      const spyOnOIsParentForNode = jest.spyOn(component, 'isParentForNode').mockReturnValue(false);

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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
      jest.spyOn(assembliesFacade, 'removeExpandedFolderKey');

      initializeComponent();
      component.treeList = <any>{
        instance: <any>{
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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
      const folders = [
        { id: '1', folderName: 'Electrical', parentId: null },
        { id: '2', folderName: 'Mechanical', parentId: null },
        { id: '567', folderName: '123', parentId: '1' },
      ] as AssemblyFolder[];
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'addExpandedFolderKey');

      initializeComponent();

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('1');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(folders);
      const testFolderStructure = { key: '123' };

      component.onRowExpanding(testFolderStructure);

      expect(assembliesFacade.addExpandedFolderKey).toHaveBeenCalledWith('123');
    });

    it('should not trigger loadFolders and addExpandedFolderKey actions if the expanded folder is a root folder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'loadFolders');
      jest.spyOn(assembliesFacade, 'addExpandedFolderKey');

      const rootFolders = [
        { id: '1', folderName: 'Electrical', parentId: null },
        { id: '2', folderName: 'Mechanical', parentId: null },
      ] as AssemblyFolder[];
      initializeComponent();

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('1');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(rootFolders);
      const testFolderStructure = { key: '1' };

      component.onRowExpanding(testFolderStructure);

      //assembliesFacade.loadFolders is also called in ngOnInit
      expect(assembliesFacade.loadFolders).toHaveBeenCalledTimes(1);
      expect(assembliesFacade.addExpandedFolderKey).not.toHaveBeenCalled();
    });
  });

  describe('onFolderAdded', () => {
    it('should call createFolder with folder name and root value when creating folder at root level', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'createFolder');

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
      jest.spyOn(assembliesFacade, 'createFolder');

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

      expect(assembliesFacade.createFolder).toHaveBeenCalledWith('New', '123');
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      initializeComponent();

      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        expect.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );

      expect(component.toolbarItems[1]).toEqual(
        expect.objectContaining({
          template: 'editAction',
          location: 'after',
        })
      );

      expect(component.toolbarItems[2]).toEqual(
        expect.objectContaining({
          template: 'addAction',
          location: 'after',
        })
      );
    });

    it('should call translate for add tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('add'));
      initializeComponent();

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.addAssembliesFolder', expect.anything(), expect.anything());
    });
    [0, 1].forEach((value) => {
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
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('delete'));
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockFolder);

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.deleteButtonTooltip', expect.anything(), expect.anything());
    });

    it('should call translate for delete disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('delete'));
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.deleteButtonDisabledTooltip', expect.anything(), expect.anything());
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
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('edit'));
      initializeComponent();

      component.toolbarItems[1].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(mockFolder);

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.editAssembliesFolderTooltip', expect.anything(), expect.anything());
    });

    it('should call translate for edit disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('select'));
      initializeComponent();

      component.toolbarItems[1].tooltipText$.subscribe();
      (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.selectAssembliesFolderToEditTooltip', expect.anything(), expect.anything());
    });

    it('should set isManageFolderPopUpVisible to true when create item clicked', () => {
      initializeComponent();

      component.isManageFolderPopUpVisible = false;

      component.setToolbarItems();
      component.toolbarItems[2].itemClicked();

      expect(component.isManageFolderPopUpVisible).toBeTruthy();
    });

    it('should call deleteSelectedFolder when item clicked', () => {
      initializeComponent();
      const spyAssemblyDelete = jest.spyOn(component, 'deleteSelectedFolder');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyAssemblyDelete).toHaveBeenCalled();
    });

    it('should call editFolder when item clicked', () => {
      initializeComponent();
      const spyEditFolder = jest.spyOn(component, 'editFolder');

      component.setToolbarItems();
      component.toolbarItems[1].itemClicked();

      expect(spyEditFolder).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call translate for no data text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('No Data'));
      
      initializeComponent();

      expect(translateSpy).toHaveBeenCalledWith('assembliesFoldersTree.noData', expect.anything(), expect.anything());
    });

    it(`should call loadFolders when selectedRootFolderId$ emits and no folders are loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'loadFolders');

      initializeComponent();

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next([]);

      expect(component.rootValue).toEqual('2');
      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('2');
    });

    it(`should call loadFolders when selectedRootFolderId$ emits and the folders for this selected root folder have not been previously loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'loadFolders');

      initializeComponent();

      const folders = [
        { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
        { id: '2', folderName: 'mechanical', path: 'customer/assemblies' },
        { id: '3', folderName: 'hvac', path: 'customer/assemblies' },
      ] as AssemblyFolder[];

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(folders);


      expect(component.rootValue).toEqual('2');
      expect(assembliesFacade.loadFolders).toHaveBeenCalledWith('2');
    });

    it(`should not call loadFolders when selectedRootFolderId$ emits and the folders for this selected root folder have been previously loaded`, () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      initializeComponent();
      const folders = [{ id: '3', folderName: 'folder', parentId: '2' }] as AssemblyFolder[];

      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(folders);

      jest.spyOn(assembliesFacade, 'loadFolders');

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
      jest.spyOn(assembliesFacade, 'loadFolders');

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
      (assembliesFacade.selectedRootFolderId$ as Subject<string>).next('2');
      (assembliesFacade.folders$ as Subject<AssemblyFolder[]>).next(mockFolders);

      expect(component.assembliesFoldersDataSource).toBeDefined();
      expect(component.assembliesFoldersDataSource).not.toBeNull();
      expect((component.assembliesFoldersDataSource as DataSource).store().key()).toEqual('id');
      const items = [];
      (component.assembliesFoldersDataSource as DataSource)
        .store()
        .load()
        .then((rows) => items.push(...(rows as AssemblyFolder[])));
      expect(items).toEqual(expectedFolderTreeSource);
    });

    [{ id: '1', folderName: 'Folder1', parentId: 'pId' } as AssemblyFolder, null, undefined].forEach((testData) => {
      it('should set selectedFolder if selectedFolder$ emits with null value', () => {
        initializeComponent();
        const initialSelectedFolder = { id: 'initialFolderId', path: '' } as AssemblyFolder;
        (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(initialSelectedFolder);

        (assembliesFacade.selectedFolder$ as Subject<AssemblyFolder>).next(testData);

        expect(component.selectedFolder).toEqual(testData);
      });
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

      jest.spyOn(assembliesFacade, 'deleteFolder');

      component.deleteSelectedFolderAction(mockFolder);

      expect(assembliesFacade.deleteFolder).toHaveBeenCalledWith('123');
    });
  });

  describe('deleteSelectedFolder', () => {
    it('should call deleteConfirmation', async () => {
      const deleteSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initializeComponent();
      component.deleteSelectedFolder({ id: '123456' } as AssemblyFolder);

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
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initializeComponent();
      const deleteSpy = jest.spyOn(component, 'deleteSelectedFolderAction');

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
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initializeComponent();
      const deleteSpy = jest.spyOn(component, 'deleteSelectedFolderAction');

      component.deleteSelectedFolder(mockFolder);
      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should correctly configure the delete dialog', async () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      initializeComponent();
      component.deleteSelectedFolder({ id: '123456' } as AssemblyFolder);
      await fixture.whenStable();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        message: 'en.assemblies.assembliesFoldersTree.permanentlyDeleteFolder',
        primaryButtonText: 'en.assemblies.deleteConfirmButtonText',
        secondaryButtonText: 'en.assemblies.deleteCancelButtonText',
      } as MEPDialogOptions);
    });
  });

  describe('onContentReady', () => {
    it('should remove loading spinner when content is ready', () => {
      initializeComponent();
      component.isSpinnerVisible = true;

      component.treeList = <any>{
        instance: <any>{
          selectRows: jest.fn().mockReturnValue('11'),
          deselectRows: jest.fn().mockReturnValue('111'),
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

      expect(eventObject.cancel).toBe(true);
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

      expect(eventObject.cancel).toBe(false);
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
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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
      expect(eventObject.cancel).toBe(true);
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
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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
      expect(eventObject.cancel).toBe(true);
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
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const assemblyItem = { id: '12323' } as Assembly;
      const eventObject = { toComponent: componentStub, itemData: assemblyItem, fromIndex: 1, toIndex: 0 };

      jest.spyOn(assembliesFacade, 'moveAssembly');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveAssembly).toHaveBeenNthCalledWith(1, '12323', 'destinationFolder');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should move a dragged folder into another folder', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue('id'),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'pId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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

      jest.spyOn(assembliesFacade, 'moveFolder');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenNthCalledWith(1, 'folderId', 'name', 'id');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should not allow to drag a folder into itself', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'folderId' } }];
        },
      };
      jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'folderId',
        },
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(eventObject.cancel).toBe(true);
    });

    it('should not allow to drag a folder into its current parent folder', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId' } }];
        },
      };
      jest.spyOn(componentStub, 'getVisibleRows');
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

      expect(eventObject.cancel).toBe(true);
    });

    it('should allow to drag a folder on top of all folders in the tree, to index 0', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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

      jest.spyOn(assembliesFacade, 'moveFolder');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenNthCalledWith(1, 'folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder to the bottom line, move it on root level', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentFolderId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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

      jest.spyOn(assembliesFacade, 'moveFolder');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenNthCalledWith(1, 'folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder in between 2 folders, move it on root level', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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

      jest.spyOn(assembliesFacade, 'moveFolder');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenNthCalledWith(1, 'folderId', 'name', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a folder in between 2 subfolders, move it into the parent of the subfolders', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'folderId' } as AssemblyFolder });
      component.rootValue = 'rootId';
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'id', parentId: 'pId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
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

      jest.spyOn(assembliesFacade, 'moveFolder');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveFolder).toHaveBeenNthCalledWith(1, 'folderId', 'name', 'pId');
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
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'differentId',
          parentId: 'parentFolderId',
          folderName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      jest.spyOn(assembliesFacade, 'moveAssembly');
      jest.spyOn(assembliesFacade, 'moveFolder');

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

      jest.spyOn(assembliesFacade, 'editFolder');

      component.onFolderEdited('new');

      expect(assembliesFacade.editFolder).toHaveBeenCalledWith(component.selectedFolder, 'new');
    });
  });
});
