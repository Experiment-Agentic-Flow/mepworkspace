import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListTreeComponent } from './content-list-tree.component';
import { Subject, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import {
  Category,
  ContentListManagementFacade,
  ContentListTreeItem,
} from '@hcworkspace/shared/content/list-management/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

describe('ContentListTreeComponent', () => {
  let component: ContentListTreeComponent;
  let fixture: ComponentFixture<ContentListTreeComponent>;
  let contentListManagementFacade: ContentListManagementFacade;

  beforeEach(waitForAsync(() => {
    contentListManagementFacade = MockService(ContentListManagementFacade);
    spyOnAllFunctions(contentListManagementFacade);
    contentListManagementFacade.categories$ = new Subject<Category[]>();
    contentListManagementFacade.contentListTreeItems$ = new Subject<ContentListTreeItem[]>();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContentListTreeComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListManagementFacade,
          useValue: contentListManagementFacade,
        },
      ],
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

  describe('ngOnInit', () => {
    it('should set contentListTreeItems', () => {
      const expectedContentListTreeItems = [
        {
          id: '1234',
          name: 'test1',
        },
        {
          id: '2345',
          name: 'test2',
        },
      ] as ContentListTreeItem[];

      contentListManagementFacade.contentListTreeItems$ = of(expectedContentListTreeItems);

      initComponent();
      component.categories = [{ id: 'electricalId', name: 'Electrical' }];

      const expectedContentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: expectedContentListTreeItems,
        }),
      });
      expect(component.contentListTreeDataSource.store).toEqual(expectedContentListTreeDataSource.store);
    });
  });

  describe('ngOnChanges', () => {
    it('should update categories', () => {
      const contentListManagementFacade = TestBed.inject(ContentListManagementFacade);

      initComponent();

      const expectedCategories = [{ id: 'electricalId', name: 'Mechanical' }];
      component.ngOnChanges({
        categories: {
          currentValue: expectedCategories,
          isFirstChange: () => true,
          firstChange: true,
          previousValue: null,
        },
      });

      expect(contentListManagementFacade.categoriesUpdated).toHaveBeenCalledWith(expectedCategories);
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
