import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListTreeComponent } from './content-list-tree.component';
import { Subject, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

describe('ContentListTreeComponent', () => {
  let component: ContentListTreeComponent;
  let fixture: ComponentFixture<ContentListTreeComponent>;
  let contentListsFacade: ContentListsFacade;

  beforeEach(waitForAsync(() => {
    contentListsFacade = MockService(ContentListsFacade);
    spyOnAllFunctions(contentListsFacade);
    contentListsFacade.categories$ = new Subject<string[]>();
    contentListsFacade.contentLists$ = new Subject<ContentList[]>();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ContentListTreeComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        {
          provide: ContentListsFacade,
          useValue: contentListsFacade,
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
    it('should set contentLists', () => {
      const expectedContentLists = [
        {
          id: '1234',
          name: 'test1',
        },
        {
          id: '2345',
          name: 'test2',
        },
      ] as ContentList[];

      contentListsFacade.contentLists$ = of(expectedContentLists);

      initComponent();
      component.categories = ['Electrical'];

      const expectedContentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: expectedContentLists,
        }),
      });
      expect(component.contentListTreeDataSource.store).toEqual(expectedContentListTreeDataSource.store);
    });
  });

  describe('ngOnChanges', () => {
    it('should update categories', () => {
      const contentListsFacade = TestBed.inject(ContentListsFacade);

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

      expect(contentListsFacade.categoriesUpdated).toHaveBeenCalledWith(expectedCategories);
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
