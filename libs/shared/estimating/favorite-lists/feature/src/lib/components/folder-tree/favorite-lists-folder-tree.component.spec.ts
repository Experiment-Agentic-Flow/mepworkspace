import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { FavoriteListsFolderTreeComponent } from './favorite-lists-folder-tree.component';
import { FavoriteListsFacade, FavoritesFolder } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { Subject } from 'rxjs';

describe('FavoriteListsFolderTreeComponent', () => {
  let component: FavoriteListsFolderTreeComponent;
  let fixture: ComponentFixture<FavoriteListsFolderTreeComponent>;
  let favoriteListsFacade: FavoriteListsFacade;

  beforeEach(() => {
    favoriteListsFacade = MockService(FavoriteListsFacade);
    spyOnAllFunctions(favoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = new Subject<string>();
    favoriteListsFacade.folders$ = new Subject<FavoritesFolder[]>();
    favoriteListsFacade.selectedFolder$ = new Subject<FavoritesFolder>();
    favoriteListsFacade.expandedFoldersKeys$ = new Subject<string[]>();

    TestBed.configureTestingModule({
      declarations: [FavoriteListsFolderTreeComponent],
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: FavoriteListsFacade,
          useValue: favoriteListsFacade,
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(FavoriteListsFolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('activeIndustry', () => {
    it('should set activeIndustry', () => {
      initializeComponent();

      const expectedIndustry = 'Mechanical';
      (favoriteListsFacade.activeIndustry$ as Subject<string>).next(expectedIndustry);

      expect(component.activeIndustry).toEqual(expectedIndustry);
    });
  });

  describe('selectedFolder', () => {
    it('should set selectedFolder', () => {
      initializeComponent();

      const expectedFolder = { id: '123456', path: 'Folder1' } as FavoritesFolder;
      (favoriteListsFacade.selectedFolder$ as Subject<FavoritesFolder>).next(expectedFolder);

      expect(component.selectedFolder).toEqual(expectedFolder);
    });
  });

  describe('expandedFoldersKeys', () => {
    it('should set folderIdsToExpand', () => {
      initializeComponent();

      const expectedExpandedFoldersKeys = ['123456', '123456789'];
      (favoriteListsFacade.expandedFoldersKeys$ as Subject<string[]>).next(expectedExpandedFoldersKeys);

      expect(component.folderIdsToExpand).toEqual(expectedExpandedFoldersKeys);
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

  describe('isRowSelected', () => {
    [null, undefined].forEach((value) =>
      it(`should return false when tree component is ${value}`, () => {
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

    it('should return true when tree component has selected row key', () => {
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

  describe('onSelectionChanged', () => {
    [
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ id: '123', folderName: 'Folder 1' } as FavoritesFolder],
        shouldBeCalledTimes: 1,
      },
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ id: '1234', folderName: 'Folder 1' } as FavoritesFolder],
        shouldBeCalledTimes: 0,
      },
      {
        selectedFolder: { id: '1234' },
        newFolder: [{ folderName: 'Folder 1' } as FavoritesFolder, { folderName: 'Folder 2' } as FavoritesFolder],
        shouldBeCalledTimes: 0,
      },
    ].forEach((testData) => {
      it(`should ${
        testData.shouldBeCalledTimes === 0 ? 'not ' : ''
      }call favoriteListsFacade selectedFolderChanged, depending if is only one row selected and the folder is currently the selected one`, () => {
        initializeComponent();

        component.selectedFolder = testData.selectedFolder as FavoritesFolder;

        component.onSelectionChanged({
          selectedRowsData: testData.newFolder,
          selectedRowKeys: [],
        } as any);
        fixture.detectChanges();

        expect(favoriteListsFacade.selectedFolderChanged).toHaveBeenCalledTimes(testData.shouldBeCalledTimes);
      });
    });
  });

  describe('onRowExpanding', () => {
    it('should trigger addExpandedFolderKey action', () => {
      const folders = [
        { id: '1', folderName: 'Electrical', parentId: null },
        { id: '2', folderName: 'Mechanical', parentId: null },
        { id: '567', folderName: '123', parentId: '1' },
      ] as FavoritesFolder[];
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      initializeComponent();

      (favoriteListsFacade.folders$ as Subject<FavoritesFolder[]>).next(folders);
      const testFolderStructure = { key: '123' };

      component.onRowExpanding(testFolderStructure);

      expect(favoriteListsFacade.addExpandedFolderKey).toHaveBeenCalledWith('123');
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
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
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

      expect(favoriteListsFacade.removeExpandedFolderKey).toHaveBeenCalledWith('123');
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the toolbar', () => {
      initializeComponent();

      component.setToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'dragAction',
          location: 'after',
        })
      );

      expect(component.toolbarItems[1]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
        })
      );

      expect(component.toolbarItems[2]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
        })
      );

      expect(component.toolbarItems[3]).toEqual(
        jasmine.objectContaining({
          template: 'addAction',
          location: 'after',
        })
      );
    });
  });
});
