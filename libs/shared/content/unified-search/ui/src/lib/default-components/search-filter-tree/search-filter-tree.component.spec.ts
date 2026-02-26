import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SearchFilterTreeComponent } from './search-filter-tree.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FilterCategory } from '../../models/filter-category';
import { Node } from 'devextreme/ui/tree_list';
import { By } from '@angular/platform-browser';

describe('SearchFilterTreeComponent', () => {
  let component: SearchFilterTreeComponent;
  let fixture: ComponentFixture<SearchFilterTreeComponent>;

  beforeEach(waitForAsync(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      declarations: [SearchFilterTreeComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        DevextremeTestDoublesModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(SearchFilterTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show a title on the filter panel if one has been specified', () => {
    const fixture = TestBed.createComponent(SearchFilterTreeComponent);
    fixture.componentInstance.config = { heading: 'Filter Title' };
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.css('.panel-header-title')).nativeElement;

    expect(header).toBeTruthy();
  });

  it('should not show a title on the filter panel if one has not been specified', () => {
    const fixture = TestBed.createComponent(SearchFilterTreeComponent);
    fixture.componentInstance.config = null;
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.css('.panel-header-title'));

    expect(header).toBeNull();
  });

  describe('Filters Data source', () => {
    it('should show the entire list of filters when there are no currently selected categories', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      const filters: FilterCategory[] = [
        { filterKey: 'parent-filter-id-a', filterHeading: 'category-heading-a', hasChildren: false },
        { filterKey: 'parent-filter-id-b', filterHeading: 'category-heading-b', hasChildren: false },
      ];
      component = fixture.componentInstance;
      component.filters = filters;
      fixture.detectChanges();

      const items = [];
      component.dataSource
        .store()
        .load()
        .then((rows) => items.push(...(rows as FilterCategory[])));

      expect(component.dataSource.store().key()).toEqual('id');
      expect(items).toEqual(filters);
      expect(component.expandedNodeKeys.length).toEqual(0);
    });

    it('should update the selected node keys list with the receiving selectedFilterIds', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key, hasChildren: true };
          },
          navigateToRow() {},
        },
      };
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [{ filterKey: 'child-filter-id', filterHeading: 'child-heading', hasChildren: true, children: [] }],
        },
      ];
      component.selectedFilterIds = ['parent-filter-id', 'child-filter-id'];
      fixture.detectChanges();

      expect(component.expandedNodeKeys.length).toEqual(2);
      expect(component.expandedNodeKeys[0]).toEqual('parent-filter-id');
      expect(component.expandedNodeKeys[1]).toEqual('child-filter-id');
    });

    it('should remove the last element from the selected node keys list if the receiving selectedFilterIds has its last item a leaf node (has no children)', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key, hasChildren: false };
          },
          navigateToRow() {},
        },
      };
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            { filterKey: 'child-filter-id-a', filterHeading: 'child-heading-a', hasChildren: false },
            { filterKey: 'child-filter-id-b', filterHeading: 'child-heading-b', hasChildren: false },
          ],
        },
      ];
      component.selectedFilterIds = ['parent-filter-id', 'child-filter-id-a'];
      fixture.detectChanges();

      expect(component.expandedNodeKeys.length).toEqual(1);
      expect(component.expandedNodeKeys[0]).toEqual('parent-filter-id');
    });

    it('should clear selected row keys list if the receiving selectedFilterIds is empty', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key, hasChildren: false };
          },
          navigateToRow() {},
        },
      };
      component.selectedRowKeys = ['child-filter-id-a',];
      component.selectedFilterIds = [];
      fixture.detectChanges();

      expect(component.selectedRowKeys).toBeEmpty();
    });
  });

  describe('On Cell Click', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key: key, hasChildren: false };
          },
          navigateToRow() {},
          collapseRow: () => {},
          expandRow: () => {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [{ filterKey: 'child-filter-id', filterHeading: 'child-heading', hasChildren: true, children: [] }],
        },
      ];
    });

    it('should expand the current row on click if is currently collapsed', () => {
      jest.spyOn(component.treeList.instance, 'getNodeByKey')
      .mockReturnValue({ key: 'some-filter-id', hasChildren: true } as any);

      const expandRowSpy = jest.spyOn(component.treeList.instance, 'expandRow');
      component.onFilterCellClicked({ key: 'some-filter-id' } as Node);
      fixture.detectChanges();

      expect(expandRowSpy).toHaveBeenCalledExactlyOnceWith('some-filter-id');
    });

    it('should collapse the current row on click if is currently expanded', () => {
      jest.spyOn(component.treeList.instance, 'getNodeByKey')
      .mockReturnValue({ key: 'parent-filter-id', hasChildren: true } as any);

      const collapseRowSpy = jest.spyOn(component.treeList.instance, 'collapseRow');
      component.onFilterCellClicked({ key: 'parent-filter-id' } as Node);
      fixture.detectChanges();

      expect(collapseRowSpy).toHaveBeenCalledExactlyOnceWith('parent-filter-id');
    });

    it('should emit the expanded node keys list plus current node key if current clicked node has no children', () => {
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [{ filterKey: 'child-filter-id', filterHeading: 'child-heading', hasChildren: false }],
        },
      ];

      const selectionChangedSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onFilterCellClicked({ key: 'child-filter-id' } as Node);
      fixture.detectChanges();

      expect(selectionChangedSpy).toHaveBeenCalledExactlyOnceWith(['parent-filter-id', 'child-filter-id']);
    });

    it('should not notify a selection change when a leaf node is clicked more than once consecutively', () => {
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [{ filterKey: 'child-filter-id', filterHeading: 'child-heading', hasChildren: false }],
        },
      ];
      component.expandedNodeKeys = ['parent-filter-id'];
      component.selectedRowKeys = ['child-filter-id'] // leaf node already selected

      const selectionChangedSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onFilterCellClicked({ key: 'child-filter-id' } as Node); // select leaf node again
      fixture.detectChanges();

      expect(selectionChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('On Row Collapsed', () => {
    it('should update and emit the expanded node keys list by removing the current node and its descendant nodes', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key: key, parent: { key: 'parent-filter-id' } };
          },
          navigateToRow() {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a', 'child-filter-id-b'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            {
              filterKey: 'child-filter-id-a',
              filterHeading: 'child-heading-a',
              hasChildren: true,
              children: [
                { filterKey: 'child-filter-id-b', filterHeading: 'child-heading-b', hasChildren: true, children: [] },
              ],
            },
          ],
        },
      ];

      const selectionChangedSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onFilterRowCollapsed({ key: 'child-filter-id-a' } as Node);
      fixture.detectChanges();

      expect(component.expandedNodeKeys).toEqual(['parent-filter-id']);
      expect(selectionChangedSpy).toHaveBeenCalledExactlyOnceWith(['parent-filter-id']);
    });
  });

  describe('On row Expanded', () => {
    it('should update the expanded node keys list by finding its ancestor and removing the descendant nodes of it', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key: key, parent: { key: 'parent-filter-id' } };
          },
          navigateToRow() {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a', 'child-filter-id-a1'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            {
              filterKey: 'child-filter-id-a',
              filterHeading: 'child-heading-a',
              hasChildren: true,
              children: [{ filterKey: 'child-filter-id-a1', filterHeading: 'child-heading-a1', hasChildren: true }],
            },
            {
              filterKey: 'child-filter-id-b',
              filterHeading: 'child-heading-b',
              hasChildren: false,
            },
          ],
        },
      ];

      component.onFilterRowExpanded({ key: 'child-filter-id-b' } as Node);
      fixture.detectChanges();

      expect(component.expandedNodeKeys).toEqual(['parent-filter-id', 'child-filter-id-b']);
    });

    it('should auto expand single children rows', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.categorySearchLevel = 'leaf'
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return {
              key: key,
              parent: { key: 'parent-filter-id' },
              hasChildren: true,
              children: [
                {
                  key: 'child-filter-id-b1',
                  parent: { key: key },
                  hasChildren: false,
                },
              ],
            };
          },
          navigateToRow() {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a', 'child-filter-id-a1'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            {
              filterKey: 'child-filter-id-a',
              filterHeading: 'child-heading-a',
              hasChildren: true,
              children: [{ filterKey: 'child-filter-id-a1', filterHeading: 'child-heading-a1', hasChildren: true }],
            },
            {
              filterKey: 'child-filter-id-b',
              filterHeading: 'child-heading-b',
              hasChildren: true,
              children: [
                {
                  filterKey: 'child-filter-id-b1',
                  filterHeading: 'child-heading-b1',
                  hasChildren: false,
                },
              ],
            },
          ],
        },
      ];

      component.onFilterRowExpanded({ key: 'child-filter-id-b' } as Node);
      fixture.detectChanges();

      expect(component.expandedNodeKeys).toEqual(['parent-filter-id', 'child-filter-id-b', 'child-filter-id-b1']);
    });

    it('should not auto expand single children rows when category search level is all', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.categorySearchLevel = 'all';
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return {
              key: key,
              parent: { key: 'parent-filter-id' },
              hasChildren: true,
              children: [
                {
                  key: 'child-filter-id-b1',
                  parent: { key: key },
                  hasChildren: false,
                },
              ],
            };
          },
          navigateToRow() {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a', 'child-filter-id-a1'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            {
              filterKey: 'child-filter-id-a',
              filterHeading: 'child-heading-a',
              hasChildren: true,
              children: [{ filterKey: 'child-filter-id-a1', filterHeading: 'child-heading-a1', hasChildren: true }],
            },
            {
              filterKey: 'child-filter-id-b',
              filterHeading: 'child-heading-b',
              hasChildren: true,
              children: [
                {
                  filterKey: 'child-filter-id-b1',
                  filterHeading: 'child-heading-b1',
                  hasChildren: false,
                },
              ],
            },
          ],
        },
      ];

      component.onFilterRowExpanded({ key: 'child-filter-id-b' } as Node);
      fixture.detectChanges();

      expect(component.expandedNodeKeys).toEqual(['parent-filter-id', 'child-filter-id-b']);
    });

    it('should emit the updated expanded node keys list', () => {
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key: key, parent: { key: 'parent-filter-id' } };
          },
          navigateToRow() {},
        },
      };
      component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a'];
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            {
              filterKey: 'child-filter-id-a',
              filterHeading: 'child-heading-a',
              hasChildren: false,
            },
            {
              filterKey: 'child-filter-id-b',
              filterHeading: 'child-heading-b',
              hasChildren: false,
            },
          ],
        },
      ];

      const selectionChangedSpy = jest.spyOn(component.selectionChanged, 'emit');
      component.onFilterRowExpanded({ key: 'child-filter-id-b' } as Node);
      fixture.detectChanges();

      expect(selectionChangedSpy).toHaveBeenCalledExactlyOnceWith(['parent-filter-id', 'child-filter-id-b']);
    });

    describe('navigateToRow', () => {
      it('should navigate to last expanded row', fakeAsync(() => {
        fixture = TestBed.createComponent(SearchFilterTreeComponent);
        component = fixture.componentInstance;
        component.treeList = <any>{
          instance: <any>{
            getNodeByKey(key: any) {
              return { key: key, parent: { key: 'parent-filter-id' } };
            },
            navigateToRow() {},
          },
        };
        component.expandedNodeKeys = ['parent-filter-id', 'child-filter-id-a', 'child-filter-id-a1'];
        component.filters = [
          {
            filterKey: 'parent-filter-id',
            filterHeading: 'parent-category-heading',
            hasChildren: true,
            children: [
              {
                filterKey: 'child-filter-id-a',
                filterHeading: 'child-heading-a',
                hasChildren: true,
                children: [{ filterKey: 'child-filter-id-a1', filterHeading: 'child-heading-a1', hasChildren: true }],
              },
              {
                filterKey: 'child-filter-id-b',
                filterHeading: 'child-heading-b',
                hasChildren: false,
              },
            ],
          },
        ];
        component.onFilterRowExpanded({ key: 'child-filter-id-b' } as Node);

        jest.spyOn(component.treeList.instance, 'navigateToRow');

        component.selectedFilterIds = ['parent-filter-id', 'child-filter-id-b'];
        tick();

        expect(component.treeList.instance.navigateToRow).toHaveBeenCalledWith('child-filter-id-b');
      }));
    });
  });

  describe('isRowSelected', () => {
    it('should return true if the row is selected', () => {
      component.selectedRowKeys = ['row1', 'row2', 'row3'];
      expect(component.isRowSelected('row1')).toBeTrue();
      expect(component.isRowSelected('row2')).toBeTrue();
      expect(component.isRowSelected('row3')).toBeTrue();
    });

    it('should return false if the row is not selected', () => {
      component.selectedRowKeys = ['row1', 'row2', 'row3'];
      expect(component.isRowSelected('row4')).toBeFalse();
      expect(component.isRowSelected('row5')).toBeFalse();

    });
  });

  describe('Auto selected leaf filter', () => {
    it('should show the leaf filter as selected', () =>{
      fixture = TestBed.createComponent(SearchFilterTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          getNodeByKey(key: any) {
            return { key, hasChildren: false };
          },
          navigateToRow() {},
        },
      };
      component.filters = [
        {
          filterKey: 'parent-filter-id',
          filterHeading: 'parent-category-heading',
          hasChildren: true,
          children: [
            { filterKey: 'child-filter-id-a', filterHeading: 'child-heading-a', hasChildren: false },
          ],
        },
      ];
      component.selectedFilterIds = ['parent-filter-id', 'child-filter-id-a'];
      fixture.detectChanges();

      expect(component.selectedRowKeys[0]).toEqual('child-filter-id-a');
    })
  })
});
