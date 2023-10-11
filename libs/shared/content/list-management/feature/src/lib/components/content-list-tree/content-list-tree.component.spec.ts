import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListTreeComponent } from './content-list-tree.component';
import { EMPTY, Subject, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { ContentListTreeFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { featureScopeName } from '../../transloco.scope';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ManageContentListComponent } from './manage-content-list/manage-content-list.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('ContentListTreeComponent', () => {
  let component: ContentListTreeComponent;
  let fixture: ComponentFixture<ContentListTreeComponent>;
  let contentListTreeFacade: ContentListTreeFacade;

  beforeEach(waitForAsync(() => {
    contentListTreeFacade = MockService(ContentListTreeFacade);
    spyOnAllFunctions(contentListTreeFacade);
    contentListTreeFacade.categories$ = new Subject<string[]>();
    contentListTreeFacade.lists$ = new Subject<ContentList[]>();
    contentListTreeFacade.selectedList$ = new Subject<ContentList>();
    contentListTreeFacade.listAddedSuccess$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [ContentListTreeComponent, MockComponent(ManageContentListComponent)],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListTreeFacade,
          useFactory: () => contentListTreeFacade,
        },
        {
          provide: MepToastService,
          useValue: MockService(MepToastService),
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).overrideComponent(ContentListTreeComponent, {
      set: {
        providers: [
          {
            provide: ContentListTreeFacade,
            useFactory: () => contentListTreeFacade,
          },
        ],
      },
    }).compileComponents();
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

    describe('setupToolbarItems', () => {
      it('should set toolbarItems', () => {
        initComponent();

        expect(component.toolbarItems.length).toBe(1);
        expect(component.toolbarItems[0]).toEqual(
          jasmine.objectContaining({
            template: 'addAction',
            location: 'after',
          })
        );
      });

      it('should call translate for add tooltip text', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translate');
        initComponent();

        expect(translateSpy).toHaveBeenCalledWith(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`);
      });

      it('should set isManageListPopUpVisible to true when create item clicked', () => {
        initComponent();

        component.toolbarItems[0].itemClicked();

        expect(component.isManageListPopUpVisible).toBeTruthy();
      });
    });
  });

  describe('ngOnChanges', () => {
    it('should update categories and set expanded row keys to empty', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);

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

      expect(contentListTreeFacade.categoriesUpdated).toHaveBeenCalledWith(expectedCategories);
      expect(component.expandedRowKeys).toEqual([]);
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
        newList: [{ description: 'test 1' } as ContentList, { description: 'Folder 2' } as ContentList],
        shouldBeCalledTimes: 0,
      },
    ].forEach((testData) => {
      it(`should ${
        testData.shouldBeCalledTimes === 0 ? 'not ' : ''
      }call contentListTreeFacade listSelected, depending if is only one row selected and the content list is currently the selected one`, () => {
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
    it('should call contentListTreeFacade listsLoaded if current row children were not loaded already', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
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

      expect(contentListTreeFacade.listsLoaded).toHaveBeenCalledWith(component.categories, expectedList.id);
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
    it('should call contentListTreeFacade listAdded', () => {
      initComponent();

      const expectedList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      component.onListAdded(expectedList);

      expect(contentListTreeFacade.listAdded).toHaveBeenCalledWith(component.categories, expectedList);
    });

    it('should show success toast when a list has been added with success', () => {
      const contentListTreeFacade = TestBed.inject(ContentListTreeFacade);
      contentListTreeFacade.listAddedSuccess$ = of({} as any);

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.callFake((key) => {
        if (key === `${featureScopeName}.contentListsTree.listCreatedSuccess`) {
          return 'success';
        }

        return '' as any;
      });

      initComponent();

      const expectedList = {
        id: '1234',
        description: 'test1',
      } as ContentList;

      component.onListAdded(expectedList);

      expect(toastService.success).toHaveBeenCalledWith('success');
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
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').and.returnValue(false);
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
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').withArgs('123456789').and.returnValue(true);
      const result = component.isRowSelected('123456789', treeMock);

      expect(result).toBeTruthy();
      expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
    });
  });
});
