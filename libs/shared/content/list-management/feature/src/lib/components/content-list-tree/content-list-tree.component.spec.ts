import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListTreeComponent } from './content-list-tree.component';
import { EMPTY, Subject, of } from 'rxjs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { ContentListTreeFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList, listAddedEvent, listEditedEvent } from '@hcworkspace/shared/content/list-management/model';
import { featureScopeName } from '../../transloco.scope';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ManageContentListComponent } from './manage-content-list/manage-content-list.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';

describe('ContentListTreeComponent', () => {
  let component: ContentListTreeComponent;
  let fixture: ComponentFixture<ContentListTreeComponent>;
  let contentListTreeFacade: ContentListTreeFacade;
  let mepDialogService: MepDialogService;

  beforeEach(waitForAsync(() => {
    contentListTreeFacade = MockService(ContentListTreeFacade);
    contentListTreeFacade.categories$ = new Subject<string[]>();
    contentListTreeFacade.lists$ = new Subject<ContentList[]>();
    contentListTreeFacade.selectedList$ = new Subject<ContentList>();
    contentListTreeFacade.expandedListIds$ = new Subject<string[]>();
    contentListTreeFacade.isSpinnerVisible$ = new Subject<boolean>();
    contentListTreeFacade.listAddedSuccess$ = EMPTY;
    contentListTreeFacade.listAddedFailure$ = EMPTY;
    contentListTreeFacade.listDeletedSuccess$ = EMPTY;
    contentListTreeFacade.listDeletedFailure$ = EMPTY;
    contentListTreeFacade.listMovedSuccess$ = EMPTY;
    contentListTreeFacade.listMovedFailure$ = EMPTY;
    contentListTreeFacade.listMovedDuplicateNameFailure$ = EMPTY;
    contentListTreeFacade.listRenamedSuccess$ = EMPTY;
    contentListTreeFacade.listRenamedFailure$ = EMPTY;

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [
        ContentListTreeComponent,
        MockComponent(ManageContentListComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        {
          provide: ContentListTreeFacade,
          useFactory: () => contentListTreeFacade,
        },
        {
          provide: MepToastService,
          useValue: MockService(MepToastService),
        },
        {
          provide: MepDialogService,
          useValue: mepDialogService,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
      .overrideComponent(ContentListTreeComponent, {
        set: {
          providers: [
            {
              provide: ContentListTreeFacade,
              useFactory: () => contentListTreeFacade,
            },
          ],
        },
      })
      .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ContentListTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set lists', () => {
      const expectedLists = [
        {
          id: '1234',
          description: 'test1',
        },
        {
          id: '2345',
          description: 'test2',
        },
      ] as ContentList[];

      contentListTreeFacade.lists$ = of(expectedLists);

      initComponent();
      component.categories = ['Electrical'];

      const expectedContentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: expectedLists,
        }),
      });
      expect(component.contentListTreeDataSource.store).toEqual(expectedContentListTreeDataSource.store);
    });

    it('should set selectedList', () => {
      const expectedList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      contentListTreeFacade.selectedList$ = of(expectedList);

      initComponent();

      expect(component.selectedList).toEqual(expectedList);
    });

    it('should set expandedRowKeys', () => {
      const expectedListIds = ['1234'];

      contentListTreeFacade.expandedListIds$ = of(expectedListIds);

      initComponent();

      expect(component.expandedRowKeys).toEqual(expectedListIds);
    });

    describe('setupToolbarItems', () => {
      it('should set toolbarItems', () => {
        initComponent();

        expect(component.toolbarItems.length).toBe(3);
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

      it('should set isManageListPopUpVisible to true and isEditModeEnabled to false when create item clicked', () => {
        initComponent();

        component.toolbarItems[2].itemClicked();

        expect(component.isManageListPopUpVisible).toBeTruthy();
        expect(component.isEditModeEnabled).toBeFalsy();
      });

      it('should call translate for disabled delete tooltip text when no list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of(null);
        initComponent();

        component.toolbarItems[0].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(
          `${featureScopeName}.contentListsTree.toolbar.deleteListTooltipDisabled`
        );
      });

      it('should call translate for disabled delete tooltip text when seededList list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        component.toolbarItems[0].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(
          `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
        );
      });

      it('should call translate for enabled delete tooltip text when a list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);
        initComponent();

        component.toolbarItems[0].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.toolbar.deleteListTooltip`);
      });

      it('should be disabled the delete button when no list is selected', () => {
        contentListTreeFacade.selectedList$ = of(null);
        initComponent();

        let result: boolean;
        component.toolbarItems[0].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeTruthy();
      });

      it('should be disabled the delete button when seeded list is selected', () => {
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        let result: boolean;
        component.toolbarItems[0].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeTruthy();
      });

      it('should be enabled the delete button when a list is selected', () => {
        contentListTreeFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);
        initComponent();

        let result: boolean;
        component.toolbarItems[0].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeFalsy();
      });

      it('should call translate for disabled edit tooltip text when no list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of(null);
        initComponent();

        component.toolbarItems[1].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(
          `${featureScopeName}.contentListsTree.toolbar.editListTooltipDisabled`
        );
      });

      it('should call translate for disabled edit tooltip text when seeded list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        component.toolbarItems[1].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(
          `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
        );
      });

      it('should call translate for enabled edit tooltip text when a list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);
        initComponent();

        component.toolbarItems[1].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.toolbar.editListTooltip`);
      });

      it('should call translate for disabled add tooltip text when seeded list is selected', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        component.toolbarItems[2].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(
          `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
        );
      });

      it('should call translate for enabled add tooltip text', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translate');
        contentListTreeFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);
        initComponent();

        component.toolbarItems[2].tooltipText$.subscribe();

        expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`);
      });

      it('should be disabled the edit button when no list is selected', () => {
        contentListTreeFacade.selectedList$ = of(null);
        initComponent();

        let result: boolean;
        component.toolbarItems[1].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeTruthy();
      });

      it('should be disabled the edit button when seeded list is selected', () => {
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        let result: boolean;
        component.toolbarItems[1].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeTruthy();
      });

      it('should be enabled the edit button when a list is selected', () => {
        contentListTreeFacade.selectedList$ = of({
          id: '1234',
          description: 'test1',
        } as ContentList);
        initComponent();

        let result: boolean;
        component.toolbarItems[1].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeFalsy();
      });

      it('should be disabled the add button when seeded list is selected', () => {
        contentListTreeFacade.selectedList$ = of({ isSeeded: true } as ContentList);
        initComponent();

        let result: boolean;
        component.toolbarItems[2].disableItem$.subscribe((value) => (result = value));

        expect(result).toBeTruthy();
      });

      it('should set isManageListPopUpVisible to true and isEditModeEnabled to true when edit item clicked', () => {
        initComponent();

        component.toolbarItems[1].itemClicked();

        expect(component.isManageListPopUpVisible).toBeTruthy();
        expect(component.isEditModeEnabled).toBeTruthy();
      });
    });
  });

  describe('ngOnChanges', () => {
    it('should update categories and set expanded row keys to empty', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      jest.spyOn(contentListTreeFacade, 'loadLists');

      initComponent();

      const expectedCategories = ['Mechanical'];
      component.ngOnChanges({
        categories: {
          currentValue: expectedCategories,
          isFirstChange: () => true,
          firstChange: true,
          previousValue: null,
        },
      });

      expect(contentListTreeFacade.loadLists).toHaveBeenCalledWith(expectedCategories);
      expect(component.expandedRowKeys).toEqual([]);
    });
  });

  describe('spinner', () => {
    [true, false].forEach((testData) => {
      it(`should ${testData ? 'show' : 'not show'} the spinner when isSpinnerVisible is ${testData}`, () => {
        contentListTreeFacade.isSpinnerVisible$ = of(testData);
        initComponent();

        const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(spinner.mepSpinner).toEqual(testData);
      });
    });
  });

  describe('onSelectionChanged', () => {
    [
      {
        selectedList: { id: '1234' },
        newList: [{ id: '123', description: 'test 1' } as ContentList],
        shouldBeCalledTimes: 1,
      },
      {
        selectedList: { id: '1234' },
        newList: [{ id: '1234', description: 'test 1' } as ContentList],
        shouldBeCalledTimes: 0,
      },
      {
        selectedList: { id: '1234' },
        newList: [{ description: 'test 1' } as ContentList, { description: 'list 2' } as ContentList],
        shouldBeCalledTimes: 0,
      },
    ].forEach((testData) => {
      it(`should ${
        testData.shouldBeCalledTimes === 0 ? 'not ' : ''
      }call contentListTreeFacade listSelected, depending if is only one row selected and the content list is currently the selected one`, () => {
        jest.spyOn(contentListTreeFacade, 'listSelected');
        initComponent();

        component.selectedList = testData.selectedList as ContentList;

        component.onSelectionChanged({
          selectedRowsData: testData.newList,
          selectedRowKeys: [],
          component: { navigateToRow() {} },
        } as any);
        fixture.detectChanges();

        expect(contentListTreeFacade.listSelected).toHaveBeenCalledTimes(testData.shouldBeCalledTimes);
      });
    });
  });

  describe('onRowExpanded', () => {
    it('should call contentListTreeFacade listExpanded', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      jest.spyOn(contentListTreeFacade, 'listExpanded');
      contentListTreeFacade.lists$ = of([
        {
          id: '1',
          description: 'test1',
          parentId: '11',
        },
        {
          id: '2',
          description: 'test2',
          parentId: '22',
        },
      ] as ContentList[]);

      initComponent();

      const expectedList = {
        id: '3',
        description: 'test3',
      } as ContentList;

      component.onRowExpanded({ key: expectedList.id });

      expect(contentListTreeFacade.listExpanded).toHaveBeenCalledWith(expectedList.id);
    });
  });

  describe('onRowCollapsed', () => {
    it('should call contentListTreeFacade listsCollapsed', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      jest.spyOn(contentListTreeFacade, 'listCollapsed');
      contentListTreeFacade.lists$ = of([
        {
          id: '1',
          description: 'test1',
        },
        {
          id: '2',
          description: 'test2',
          parentId: '1',
        },
      ] as ContentList[]);

      initComponent();

      const expectedList = {
        id: '1',
        description: 'test1',
      } as ContentList;

      component.onRowCollapsed({ key: expectedList.id });

      expect(contentListTreeFacade.listCollapsed).toHaveBeenCalledWith(expectedList.id);
    });
  });

  describe('onAdd', () => {
    it('should not allow to drag a list into itself', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).not.toHaveBeenCalled();
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTruthy();
    });

    it('should not allow to drag a list into its current parent list', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).not.toHaveBeenCalled();
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
      expect(eventObject.cancel).toBeTruthy();
    });

    it('should not allow to drag a normal list into seeded list', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null, isSeeded: true } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.listToSeededListMoveError`);
    });

    it('should not allow to drag a seeded list into normal list', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root', isSeeded: true } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root', isSeeded: true } };
        },
      };
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).not.toHaveBeenCalled();
      expect(eventObject.cancel).toBeTruthy();
      expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.seededListMoveError`);
    });

    it('should allow to drag a list on top of all lists in the tree, to index 0', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 0,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListTreeFacade.listMoved).toHaveBeenCalledWith('child1', null);
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list to the bottom line, move it on root level', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 3,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListTreeFacade.listMoved).toHaveBeenCalledWith('child1', null);
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list in between 2 lists, move it on root level', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListTreeFacade.listMoved).toHaveBeenCalledWith('child1', null);
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list in between 2 sub lists, move it into the parent of the sub lists', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'child2', parentId: 'root' } },
            { data: { id: 'root2', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'root2', parentId: null } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: false,
        cancel: false,
        itemData: {
          id: 'root2',
          parentId: null,
        } as ContentList,
        component: componentStub,
        toIndex: 1,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListTreeFacade.listMoved).toHaveBeenCalledWith('root2', 'root');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });

    it('should allow to drag a list into another list', () => {
      jest.spyOn(contentListTreeFacade, 'listMoved');
      initComponent();
      const componentStub = {
        getVisibleRows() {
          return [
            { data: { id: 'root', parentId: null } },
            { data: { id: 'child1', parentId: 'root' } },
            { data: { id: 'root1', parentId: null } },
          ];
        },
        getNodeByKey() {
          return { data: { id: 'child1', parentId: 'root' } };
        },
      };
      const getVisibleRowsSpy = jest.spyOn(componentStub, 'getVisibleRows');
      const eventObject = {
        dropInsideItem: true,
        cancel: false,
        itemData: {
          id: 'child1',
          parentId: 'root',
        } as ContentList,
        component: componentStub,
        toIndex: 2,
      };

      component.onAdd(eventObject);

      expect(contentListTreeFacade.listMoved).toHaveBeenCalledTimes(1);
      expect(contentListTreeFacade.listMoved).toHaveBeenLastCalledWith('child1', 'root1');
      expect(getVisibleRowsSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onClosePopUp', () => {
    it('should set isManageListPopUpVisible to false', () => {
      initComponent();

      component.onClosePopup();

      expect(component.isManageListPopUpVisible).toBeFalsy();
    });
  });

  describe('onListAdded', () => {
    it('should add the list as a root list', () => {
      contentListTreeFacade.selectedList$ = of({} as ContentList);
      jest.spyOn(contentListTreeFacade, 'listAdded');
      initComponent();

      const expectedList = {
        description: 'description-1',
        parentId: null,
      } as ContentList;

      component.onListAdded({ description: 'description-1', isRootList: true });

      expect(contentListTreeFacade.listAdded).toHaveBeenCalledWith(component.categories, expectedList);
    });

    it('should add the list under some other list', () => {
      contentListTreeFacade.selectedList$ = of({ id: 'id-1' } as ContentList);
      jest.spyOn(contentListTreeFacade, 'listAdded');
      initComponent();

      const expectedList = {
        description: 'description-1',
        parentId: 'id-1',
      } as ContentList;

      component.onListAdded({ description: 'description-1', isRootList: false });

      expect(contentListTreeFacade.listAdded).toHaveBeenCalledWith(component.categories, expectedList);
    });

    it('should show success toast when a list has been added with success', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.listAddedSuccess$ = of({} as any);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listCreatedSuccess`) {
          return 'success';
        }

        return '' as any;
      });

      initComponent();

      const expectedList = {
        description: 'description-1',
        isRootList: false,
      } as listAddedEvent;

      component.onListAdded(expectedList);

      expect(toastService.success).toHaveBeenCalledWith('success');
    });

    it('should show error toast when failure on adding list ', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.listAddedFailure$ = of({} as any);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listCreatedFailure`) {
          return 'error';
        }

        return '' as any;
      });

      initComponent();

      const expectedList = {
        description: 'description-1',
        isRootList: false,
      } as listAddedEvent;

      component.onListAdded(expectedList);

      expect(toastService.error).toHaveBeenCalledWith('error');
    });
  });

  describe('onListEdited', () => {
    it('should call contentListTreeFacade listRenamed', () => {
      contentListTreeFacade.selectedList$ = of({ id: 'id-1' } as ContentList);
      jest.spyOn(contentListTreeFacade, 'listRenamed');
      initComponent();

      const expectedList = {
        description: 'description-1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(contentListTreeFacade.listRenamed).toHaveBeenCalledWith('id-1', expectedList.description);
    });

    it('should show success toast when a list has been renamed with success', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.selectedList$ = of({id: 'id-1'} as ContentList);
      contentListTreeFacade.listRenamedSuccess$ = of({} as any);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listRenamedSuccess`) {
          return 'success';
        }

        return '' as any;
      });

      initComponent();

      const expectedList = {
        description: 'test1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(toastService.success).toHaveBeenCalledWith('success');
    });

    it('should show error toast when a list has not been renamed', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.selectedList$ = of({id: 'id-1'} as ContentList);
      contentListTreeFacade.listRenamedFailure$ = of({} as any);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listRenamedFailure`) {
          return 'error';
        }

        return '' as any;
      });

      initComponent();

      const expectedList = {
        description: 'test1',
      } as listEditedEvent;

      component.onListEdited(expectedList);

      expect(toastService.error).toHaveBeenCalledWith('error');
    });
  });

  describe('isRowSelected', () => {
    [null, undefined].forEach((value) =>
      it('should return false when tree component is ${value}', () => {
        initComponent();

        const result = component.isRowSelected('', value);

        expect(result).toBeFalsy();
      })
    );

    it('should return false when tree component has no selected row key', () => {
      initComponent();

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

    it('should return true when tree component has a selected row key', () => {
      initComponent();

      const treeMock = {
        isRowSelected(rowId: string) {
          return false;
        },
      };
      jest.spyOn(treeMock, 'isRowSelected').mockImplementation((rowId) => rowId === '123456789');
      const result = component.isRowSelected('123456789', treeMock);

      expect(result).toBeTruthy();
      expect(treeMock.isRowSelected).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteList', () => {
    it('should correctly configure the delete dialog', () => {
      contentListTreeFacade.selectedList$ = of({
        id: '1234',
        description: 'test1',
      } as ContentList);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });
      initComponent();

      component.toolbarItems[0].itemClicked();

      expect(mepDialogService.customDialog).toHaveBeenCalledWith(
        expect.objectContaining({
          title: `${featureScopeName}.contentListsTree.deleteListDialogTitle`,
          message: `${featureScopeName}.contentListsTree.deleteListDialogDescription`,
        } as MEPDialogOptions)
      );
    });

    it('should open delete dialog', () => {
      contentListTreeFacade.selectedList$ = of({
        id: '1234',
        description: 'test1',
      } as ContentList);
      const confirmationDialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(false),
      });
      initComponent();

      component.toolbarItems[0].itemClicked();

      expect(confirmationDialogSpy).toHaveBeenCalled();
    });

    it('should call contentListTreeFacade deleteList if confirmation is true', () => {
      contentListTreeFacade.selectedList$ = of({
        id: '1234',
        description: 'test1',
      } as ContentList);
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      jest.spyOn(contentListTreeFacade, 'listDeleted');
      initComponent();

      component.toolbarItems[0].itemClicked();

      expect(contentListTreeFacade.listDeleted).toHaveBeenCalledWith('1234');
    });

    it('should show success toast when a list has been deleted with success and reset the expanded node keys', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.listDeletedSuccess$ = of({} as any);
      contentListTreeFacade.selectedList$ = of({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listDeletedSuccess`) {
          return 'success';
        }

        return '' as any;
      });

      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initComponent();

      component.toolbarItems[0].itemClicked();

      expect(toastService.success).toHaveBeenCalledWith('success');
      expect(component.expandedRowKeys).toEqual([]);
    });

    it('should show error toast when a list has not been deleted', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.listDeletedFailure$ = of({} as any);
      contentListTreeFacade.selectedList$ = of({
        id: '1234',
        description: 'test1',
      } as ContentList);

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listDeletedFailure`) {
          return 'error';
        }

        return '' as any;
      });

      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      initComponent();

      component.toolbarItems[0].itemClicked();

      expect(toastService.error).toHaveBeenCalledWith('error');
    });
  });

  describe('moveList', () => {
    let contentListTreeFacade: ContentListTreeFacade;
    let toastService: MepToastService;
    let translocoService: TranslocoService;

    const componentStub = {
      getVisibleRows() {
        return [
          { data: { id: 'root', parentId: null } },
          { data: { id: 'child1', parentId: 'root' } },
          { data: { id: 'root1', parentId: null } },
        ];
      },
      getNodeByKey() {
        return { data: { id: 'child1', parentId: 'root' } };
      },
    };

    const eventObject = {
      dropInsideItem: true,
      cancel: false,
      itemData: {
        id: 'child1',
        parentId: 'root',
      } as ContentList,
      component: componentStub,
      toIndex: 2,
    };

    beforeEach(() => {
      contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      toastService = TestBed.inject(MepToastService);
      translocoService = TestBed.inject(TranslocoService);
    });

    it('should show success toast when a list has been moved with success and reset the expanded node keys', () => {
      contentListTreeFacade.listMovedSuccess$ = of({} as any);

      jest.spyOn(toastService, 'success');
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listMovedSuccess`) {
          return 'success';
        }

        return '' as any;
      });

      initComponent();
      component.onAdd(eventObject);

      expect(toastService.success).toHaveBeenCalledWith('success');
      expect(component.expandedRowKeys).toEqual([]);
    });

    it('should show error toast when a list has not been moved', () => {
      contentListTreeFacade.listMovedFailure$ = of({} as any);

      jest.spyOn(toastService, 'error');
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listMovedFailure`) {
          return 'error';
        }

        return '' as any;
      });

      initComponent();
      component.onAdd(eventObject);

      expect(toastService.error).toHaveBeenCalledWith('error');
      expect(component.expandedRowKeys).toEqual([]);
    });

    it('should show error toast when a list has not been moved because of duplicate name', () => {
      contentListTreeFacade.listMovedDuplicateNameFailure$ = of({} as any);

      jest.spyOn(toastService, 'error');
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.listMovedDuplicateNameFailure`) {
          return 'error';
        }

        return '' as any;
      });

      initComponent();
      component.onAdd(eventObject);

      expect(toastService.error).toHaveBeenCalledWith('error');
      expect(component.expandedRowKeys).toEqual([]);
    });
  });

  describe('setCellDescription', () => {
    it('should return the cell text if the list description is not Trimble Recommendations', () => {
      initComponent();

      const result = component.setCellDescription({
        data: {
          id: '123',
          description: 'test',
        } as ContentList,
        text: 'test',
      });

      expect(result).toEqual('test');
    });

    it('should return the translated text if the list description is Trimble Recommendations', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === `${featureScopeName}.contentListsTree.trimbleRecommendations`) {
          return 'Trimble Recommendations Translation';
        }

        return '' as any;
      });

      initComponent();

      const result = component.setCellDescription({
        data: {
          id: '123',
          description: 'Trimble Recommendations',
        } as ContentList,
        text: 'Trimble Recommendations',
      });

      expect(result).toEqual('Trimble Recommendations Translation');
    });
  });
});
