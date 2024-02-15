import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { Assembly, UiContentList, ListStatusMode, ListCategories } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, ProviderScope } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ListTreeComponent } from './list-tree.component';
import { FormsModule } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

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

describe('ListTreeComponent', () => {
  let component: ListTreeComponent;
  let fixture: ComponentFixture<ListTreeComponent>;
  let assembliesFacade: AssembliesFacade;
  let mepDialogService: MepDialogService;

  const mockCategories = {
    industry: DiscriminatorIndustry.Electrical,
    rootIdentifier: 'rootIdentifier',
    region: 'region',
  };

  beforeEach(() => {
    const config: AssembliesConfig = <any>{};

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.lists$ = new Subject<UiContentList[]>();
    assembliesFacade.selectedList$ = new Subject<UiContentList>();
    assembliesFacade.selectedAssembly$ = new Subject<Assembly>();
    assembliesFacade.expandedListsKeys$ = new Subject<string[]>();
    assembliesFacade.selectedCategories$ = of(mockCategories);

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key: string, params: any, scope: ProviderScope) {
        return of(key);
      },
      translate(key) {
        return key;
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
        ListTreeComponent,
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
    TestBed.overrideComponent(ListTreeComponent, {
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
    fixture = TestBed.createComponent(ListTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('onSelectionChanged', () => {
    [
      {
        selectedList: { id: '1234' },
        newList: [{ id: '123', description: 'List 1' } as UiContentList],
        shouldBeCalledTimes: 1,
      },
      {
        selectedList: { id: '1234' },
        newList: [{ id: '1234', description: 'List 1' } as UiContentList],
        shouldBeCalledTimes: 0,
      },
      {
        selectedList: { id: '1234' },
        newList: [{ description: 'List 1' } as UiContentList, { description: 'List 2' } as UiContentList],
        shouldBeCalledTimes: 0,
      },
    ].forEach((testData) => {
      it(`should ${
        testData.shouldBeCalledTimes === 0 ? 'not ' : ''
      }call assembliesFacade selectedListChanged, depending if is only one row selected and the list is currently the selected one`, () => {
        jest.spyOn(assembliesFacade, 'selectedListChanged');

        initializeComponent();

        component.selectedList = testData.selectedList as UiContentList;

        component.onSelectionChanged({
          selectedRowsData: testData.newList,
          selectedRowKeys: [],
          component: { navigateToRow(key) {} },
        } as any);
        fixture.detectChanges();

        expect(assembliesFacade.selectedListChanged).toHaveBeenCalledTimes(testData.shouldBeCalledTimes);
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

    it('onRowCollapsed should trigger a removeExpandedListKey action', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      jest.spyOn(assembliesFacade, 'removeExpandedListKey');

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
      const testListStructure = { id: '567', key: '123' };

      component.onRowCollapsed(testListStructure);

      expect(assembliesFacade.removeExpandedListKey).toHaveBeenCalledWith('123');
    });
  });

  describe('onClosePopup', () => {
    it('should set isManageListPopUpVisible to false', () => {
      initializeComponent();
      component.isManageListPopUpVisible = true;

      component.onClosePopup();

      expect(component.isManageListPopUpVisible).toBeFalsy();
    });

    it('should set isEditList to false', () => {
      const fixture = TestBed.createComponent(ListTreeComponent);
      component = fixture.componentInstance;
      component.isEditList = true;

      component.onClosePopup();

      expect(component.isEditList).toBeFalsy();
    });
  });

  describe('onRowExpanding', () => {
    // it('should trigger loadLists and addExpandedListKey actions if the expanded list is not a root list', () => {
    //   const lists = [
    //     { id: '1', description: 'Electrical', parentId: null },
    //     { id: '2', description: 'Mechanical', parentId: null },
    //     { id: '567', description: '123', parentId: '1' },
    //   ] as UiContentList[];
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'addExpandedListKey');

    //   initializeComponent();

    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(lists);
    //   const testListStructure = { key: '123' };

    //   component.onRowExpanding(testListStructure);

    //   expect(assembliesFacade.addExpandedListKey).toHaveBeenCalledWith('123');
    // });

    // it('should not trigger loadLists and addExpandedListKey actions if the expanded list is a root list', () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'loadLists');
    //   jest.spyOn(assembliesFacade, 'addExpandedListKey');

    //   const rootLists = [
    //     { id: '1', description: 'Electrical', parentId: null },
    //     { id: '2', description: 'Mechanical', parentId: null },
    //   ] as UiContentList[];
    //   initializeComponent();

    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(rootLists);
    //   const testListStructure = { key: '1' };

    //   component.onRowExpanding(testListStructure);

    //   //assembliesFacade.loadLists is also called in ngOnInit
    //   expect(assembliesFacade.loadLists).toHaveBeenCalledTimes(1);
    //   expect(assembliesFacade.addExpandedListKey).not.toHaveBeenCalled();
    // });
  });

  describe('onListAdded', () => {
    // it('should call createList with list name and root value when creating list at root level', () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'createList');

    //   initializeComponent();
    //   const newListDataMock = {
    //     topLevelList: true,
    //     description: 'New',
    //   };
    //   component.rootValue = '1';
    //   component.onListAdded(newListDataMock);

    //   expect(assembliesFacade.createList).toHaveBeenCalledWith('New', '1');
    // });

    // it('should call createList with list name and selected list id when creating sublist', () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'createList');

    //   initializeComponent();
    //   const newListDataMock = {
    //     topLevelList: false,
    //     description: 'New',
    //   };
    //   const selectedListDataMock = {
    //     id: '123',
    //     industry: 'industry',
    //     parentId: '789',
    //     description: 'List',
    //     hasChildren: true,
    //   };
    //   (assembliesFacade.selectedList$ as Subject<UiContentList>).next(selectedListDataMock);

    //   component.treeList = <any>{
    //     instance: <any>{
    //       isRowExpanded() {
    //         return true;
    //       },
    //     },
    //   };

    //   component.onListAdded(newListDataMock);

    //   expect(assembliesFacade.createList).toHaveBeenCalledWith('New', '123');
    // });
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

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.addAssembliesList', expect.anything(), expect.anything());
    });
    [0, 1].forEach((value) => {
      it('should set disabledItem$ to true when list selected', () => {
        const mockList = {
          id: '123',
          industry: 'industry',
          parentId: '789',
          description: 'List',
          hasChildren: true,
        };
        initializeComponent();
        (assembliesFacade.selectedList$ as Subject<UiContentList>).next(mockList);

        let result;
        component.toolbarItems[value].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeFalsy();
      });

      it('should set disabledItem$ to false when list not selected', () => {
        initializeComponent();

        let result;
        component.toolbarItems[value].disableItem$.subscribe((value) => (result = value));
        (assembliesFacade.selectedList$ as Subject<UiContentList>).next(null);

        expect(result).toBeTruthy();
      });
    });

    it('should call translate for delete enabled tooltip text', () => {
      const mockList = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('delete'));
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedList$ as Subject<UiContentList>).next(mockList);

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.deleteButtonTooltip', expect.anything(), expect.anything());
    });

    it('should call translate for delete disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('delete'));
      initializeComponent();

      component.toolbarItems[0].tooltipText$.subscribe();
      (assembliesFacade.selectedList$ as Subject<UiContentList>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.deleteButtonDisabledTooltip', expect.anything(), expect.anything());
    });

    it('should call translate for edit enabled tooltip text', () => {
      const mockList = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('edit'));
      initializeComponent();

      component.toolbarItems[1].tooltipText$.subscribe();
      (assembliesFacade.selectedList$ as Subject<UiContentList>).next(mockList);

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.editAssembliesListTooltip', expect.anything(), expect.anything());
    });

    it('should call translate for edit disabled tooltip text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('select'));
      initializeComponent();

      component.toolbarItems[1].tooltipText$.subscribe();
      (assembliesFacade.selectedList$ as Subject<UiContentList>).next(null);

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.selectAssembliesListToEditTooltip', expect.anything(), expect.anything());
    });

    it('should set isManageListPopUpVisible to true when create item clicked', () => {
      initializeComponent();

      component.isManageListPopUpVisible = false;

      component.setToolbarItems();
      component.toolbarItems[2].itemClicked();

      expect(component.isManageListPopUpVisible).toBeTruthy();
    });

    it('should call deleteSelectedList when item clicked', () => {
      initializeComponent();
      const spyAssemblyDelete = jest.spyOn(component, 'deleteSelectedList');

      component.setToolbarItems();
      component.toolbarItems[0].itemClicked();

      expect(spyAssemblyDelete).toHaveBeenCalled();
    });

    it('should call editList when item clicked', () => {
      initializeComponent();
      const spyEditList = jest.spyOn(component, 'editList');

      component.setToolbarItems();
      component.toolbarItems[1].itemClicked();

      expect(spyEditList).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call translate for no data text', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'selectTranslate').mockReturnValue(of('No Data'));
      
      initializeComponent();

      expect(translateSpy).toHaveBeenCalledWith('assembliesListsTree.noData', expect.anything(), expect.anything());
    });

    // it(`should call loadLists when selectedRootListId$ emits and no lists are loaded`, () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'loadLists');

    //   initializeComponent();

    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next([]);

    //   expect(component.rootValue).toEqual('2');
    //   expect(assembliesFacade.loadLists).toHaveBeenCalledWith('2');
    // });

    // it(`should call loadLists when selectedRootListId$ emits and the lists for this selected root list have not been previously loaded`, () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'loadLists');

    //   initializeComponent();

    //   const lists = [
    //     { id: '1', description: 'electrical', industry: 'customer/assemblies' },
    //     { id: '2', description: 'mechanical', industry: 'customer/assemblies' },
    //     { id: '3', description: 'hvac', industry: 'customer/assemblies' },
    //   ] as UiContentList[];

    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(lists);


    //   expect(component.rootValue).toEqual('2');
    //   expect(assembliesFacade.loadLists).toHaveBeenCalledWith('2');
    // });

    // it(`should not call loadLists when selectedRootListId$ emits and the lists for this selected root list have been previously loaded`, () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   initializeComponent();
    //   const lists = [{ id: '3', description: 'list', parentId: '2' }] as UiContentList[];

    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(lists);

    //   jest.spyOn(assembliesFacade, 'loadLists');

    //   expect(component.rootValue).toEqual('2');
    //   expect(assembliesFacade.loadLists).not.toHaveBeenCalled();
    // });

    // it(`should NOT call loadLists when rootValue is set`, () => {
    //   const mockLists = [
    //     { id: '1', description: 'electrical', industry: 'customer/assemblies' },
    //     { id: '2', description: 'mechanical', industry: 'customer/assemblies' },
    //     { id: '3', description: 'hvac', industry: 'customer/assemblies' },
    //   ] as UiContentList[];

    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   jest.spyOn(assembliesFacade, 'loadLists');

    //   initializeComponent();
    //   component.rootValue = '1';
    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(mockLists);

    //   expect(assembliesFacade.loadLists).not.toHaveBeenCalled();
    // });

    // it('should set list tree data source', () => {
    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   const mockLists = [
    //     { id: '1', description: 'List1', parentId: null },
    //     { id: '12', description: 'List2', parentId: '1' },
    //     { id: '123', description: 'List3', parentId: '12' },
    //   ] as UiContentList[];
    //   const expectedListTreeSource = [
    //     { id: '12', description: 'List2', parentId: '1' },
    //     { id: '123', description: 'List3', parentId: '12' },
    //   ] as UiContentList[];

    //   initializeComponent();
    //   (assembliesFacade.lists$ as Subject<UiContentList[]>).next(mockLists);

    //   expect(component.assembliesListsDataSource).toBeDefined();
    //   expect(component.assembliesListsDataSource).not.toBeNull();
    //   expect((component.assembliesListsDataSource as DataSource).store().key()).toEqual('id');
    //   const items = [];
    //   (component.assembliesListsDataSource as DataSource)
    //     .store()
    //     .load()
    //     .then((rows) => items.push(...(rows as UiContentList[])));
    //   expect(items).toEqual(expectedListTreeSource);
    // });

    [{ id: '1', description: 'List1', parentId: 'pId' } as UiContentList, null, undefined].forEach((testData) => {
      it('should set selectedList if selectedList$ emits with null value', () => {
        initializeComponent();
        const initialSelectedList = { id: 'initialListId', industry: '' } as UiContentList;
        (assembliesFacade.selectedList$ as Subject<UiContentList>).next(initialSelectedList);

        (assembliesFacade.selectedList$ as Subject<UiContentList>).next(testData);

        expect(component.selectedList).toEqual(testData);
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

    it('should set listIdsToExpand from assembliesFacade.expandedListsKeys', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const mockExpandedListsKeys = ['1', '2', '3'];
      initializeComponent();

      (assembliesFacade.expandedListsKeys$ as Subject<string[]>).next(mockExpandedListsKeys);

      expect(component.listIdsToExpand).toEqual(mockExpandedListsKeys);
    });
  });

  describe('deleteSelectedListAction', () => {
    it('should call deleteList from assemblies facade', () => {
      const mockList = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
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

      jest.spyOn(assembliesFacade, 'deleteList');

      component.deleteSelectedListAction(mockList);

      expect(assembliesFacade.deleteList).toHaveBeenCalledWith('123');
    });
  });

  describe('deleteSelectedList', () => {
    it('should call deleteConfirmation', async () => {
      const deleteSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initializeComponent();
      component.deleteSelectedList({ id: '123456' } as UiContentList);

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should call deleteSelectedListAction pasing the list id if confirmation is true', async () => {
      const mockList = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initializeComponent();
      const deleteSpy = jest.spyOn(component, 'deleteSelectedListAction');

      component.deleteSelectedList(mockList);
      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalledWith(mockList);
    });

    it('should not call deleteSelectedListAction if confirmation is false ', async () => {
      const mockList = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initializeComponent();
      const deleteSpy = jest.spyOn(component, 'deleteSelectedListAction');

      component.deleteSelectedList(mockList);
      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should correctly configure the delete dialog', async () => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      initializeComponent();
      component.deleteSelectedList({ id: '123456' } as UiContentList);
      await fixture.whenStable();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        message: 'assemblies.assembliesListsTree.permanentlyDeleteList',
        primaryButtonText: 'assemblies.deleteConfirmButtonText',
        secondaryButtonText: 'assemblies.deleteCancelButtonText',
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
    it('should not allow to drag an assembly in between lists', () => {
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

    it('should allow to drag a lists in between lists', () => {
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
    it("should not allow to drag an assembly into the assembly's current list", () => {
      initializeComponent();
      component.selectedAssemblyId = 'id';
      component.selectedList = { id: 'destListId' } as UiContentList;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'destListId' } }, { data: { id: 'otherList' } }];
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

    it('should not allow to drag an assembly somewhere else than into a list', () => {
      initializeComponent();
      component.selectedAssemblyId = 'id';
      component.selectedList = { id: 'destListId' } as UiContentList;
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

    it("should move a dragged assembly into the destination list when this list is not the assembly's current list ", () => {
      initializeComponent();
      component.selectedAssemblyId = '12323';
      component.selectedList = { id: 'selectedList' } as UiContentList;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'destinationList' } }, { data: { id: 'selectedList' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const assemblyItem = { id: '12323' } as Assembly;
      const eventObject = { toComponent: componentStub, itemData: assemblyItem, fromIndex: 1, toIndex: 0 };

      jest.spyOn(assembliesFacade, 'moveAssembly');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveAssembly).toHaveBeenNthCalledWith(1, '12323', 'destinationList');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should move a dragged list into another list', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      component.categories = mockCategories;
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
          id: 'listId',
          parentId: 'parentListId',
          listName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveList).toHaveBeenNthCalledWith(1, mockCategories, 'listId', 'id');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should not allow to drag a list into itself', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'listId' } }];
        },
      };
      jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'listId',
        },
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(eventObject.cancel).toBe(true);
    });

    it('should not allow to drag a list into its current parent list', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentListId' } }];
        },
      };
      jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'listId',
          parentId: 'parentListId',
        },
        toComponent: componentStub,
      };

      component.onAdd(eventObject);

      expect(eventObject.cancel).toBe(true);
    });

    it('should allow to drag a list on top of all lists in the tree, to index 0', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      component.rootValue = 'rootId';
      component.categories = mockCategories;
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentListId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'listId',
          parentId: 'parentListId',
          listName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveList).toHaveBeenNthCalledWith(1, mockCategories, 'listId', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list to the bottom line, move it on root level', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      component.rootValue = 'rootId';
      component.categories = mockCategories;
      component.treeList = {
        instance: {
          expandRow: jest.fn().mockReturnValue(Promise.resolve()),
        } as any,
      } as any;
      const componentStub = {
        getVisibleRows() {
          return [{ data: { id: 'parentListId', parentId: 'rootId' } }];
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      let eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'listId',
          parentId: 'parentListId',
          listName: 'name',
        },
        toComponent: componentStub,
        toIndex: 3,
      };

      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveList).toHaveBeenNthCalledWith(1, mockCategories, 'listId', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list in between 2 lists, move it on root level', () => {
      initializeComponent();

      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      component.rootValue = 'rootId';
      component.categories = mockCategories;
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
          id: 'listId',
          parentId: 'parentListId',
          listName: 'name',
        },
        toComponent: componentStub,
        toIndex: 1,
      };

      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveList).toHaveBeenNthCalledWith(1, mockCategories, 'listId', 'rootId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list in between 2 sublists, move it into the parent of the sublists', () => {
      initializeComponent();
      component.onDragEnd({ cancel: false, itemData: { id: 'listId' } as UiContentList });
      component.rootValue = 'rootId';
      component.categories = mockCategories;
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
          id: 'listId',
          parentId: 'parentListId',
          listName: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(assembliesFacade.moveList).toHaveBeenNthCalledWith(1, mockCategories, 'listId', 'pId');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should only drop an assembly or a list', () => {
      initializeComponent();
      (assembliesFacade.selectedList$ as Subject<UiContentList>).next({ id: 'fId' } as UiContentList);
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
          parentId: 'parentListId',
          description: 'name',
        },
        toComponent: componentStub,
        toIndex: 0,
      };

      jest.spyOn(assembliesFacade, 'moveAssembly');
      jest.spyOn(assembliesFacade, 'moveList');

      component.onAdd(eventObject);

      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(assembliesFacade.moveAssembly).not.toHaveBeenCalled();
      expect(assembliesFacade.moveList).not.toHaveBeenCalled();
    });
  });

  describe('editList', () => {
    it('should set isEditList to true', () => {
      const selectedListDataMock = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      initializeComponent();
      component.isEditList = false;
      component.selectedList = selectedListDataMock;

      component.editList();

      expect(component.isEditList).toBeTruthy();
    });

    it('should set isManageListPopUpVisible to true', () => {
      const selectedListDataMock = {
        id: '123',
        industry: 'industry',
        parentId: '789',
        description: 'List',
        hasChildren: true,
      };
      initializeComponent();
      component.isManageListPopUpVisible = false;
      component.selectedList = selectedListDataMock;

      component.editList();

      expect(component.isManageListPopUpVisible).toBeTruthy();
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

  describe('onListEdited', () => {
    it('should call editList with selected list and new list name', () => {
      initializeComponent();
      const listDataMock = {
        description: 'name',
      } as UiContentList;
      component.selectedList = listDataMock;

      jest.spyOn(assembliesFacade, 'renameList');

      component.onListEdited('new');

      expect(assembliesFacade.renameList).toHaveBeenCalledWith(component.selectedList, 'new');
    });
  });
});
