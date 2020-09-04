import { Directive, Input } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';
import { SearchFilterComponent } from './search-filter.component';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { CategorySelectorComponent } from '../../custom-components/category-selector/category-selector.component';

describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: ComponentFixture<SearchFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SearchFilterComponent, MockComponent(CategorySelectorComponent)],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), FormsModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display a list of filter categories', () => {
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    component.filters = <any>[
      { filterHeading: 'category-heading-a' }, 
      { filterHeading: 'category-heading-b' }
    ];
    fixture.detectChanges();

    const categories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(x => x.componentInstance as CategorySelectorComponent)

    expect(categories.length).toEqual(2);
  });

  it('should display category dividers', () => {
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    component.filters = <any>[
      { filterHeading: 'category-heading-a' }, 
      { filterHeading: 'category-heading-b' }
    ];
    fixture.detectChanges();
    
    const categoryDividers = fixture.debugElement.queryAll(By.css('.category-divider'));

    expect(categoryDividers.length).toEqual(2);
  });

  it('should NOT display a category divider when there is only a single category', () => {
    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    component.filters = <any>[
      { filterHeading: 'category-heading-a' }, 
    ];
    fixture.detectChanges();
    
    const categoryDividers = fixture.debugElement.queryAll(By.css('.category-divider'));

    expect(categoryDividers.length).toEqual(0);
  });

  describe('Filters Datasource', () => {
    it('should show the entire list of filters when there are no currently selected categories', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      component.filters = <any>[
      { 
        id: 'filter-id-a', 
        filterHeading: 'category-heading-a', 
      },
      {
        id: 'filter-id-b', 
        filterHeading: 'category-heading-b',
      }];
      fixture.detectChanges();
  
      const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);
  
      expect(filterCategories.length).toEqual(2);
    });
  
    it('should show the last selected category that has children as the top most category', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      component.selectedFilterIds = ['parent-filter', 'child-filter-id'];
      component.filters = <any>[
      { 
        id: 'parent-filter-id-a', 
        filterHeading: 'parent-category-heading-a', 
        children: [
          { id: 'child-filter-id', filterHeading: 'child-heading', hasChildren: true, children: []}
        ]
      },
      {
        id: 'parent-filter-id-b', 
        filterHeading: 'parent-category-heading-b',
      }];
      fixture.detectChanges();
  
      const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);
  
      expect(filterCategories.length).toEqual(1);
      expect(filterCategories[0].category.id).toEqual('child-filter-id');
    });
  
    it('should NOT show the last selected category as the top most category when the category has no further children', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      component.selectedFilterIds = ['parent-filter', 'child-filter-id'];
      component.filters = <any>[
      { 
        id: 'parent-filter-id-a', 
        filterHeading: 'parent-category-heading-a', 
        children: [
          { id: 'child-filter-id', filterHeading: 'child-heading', hasChildren: false }
        ]
      },
      {
        id: 'parent-filter-id-b', 
        filterHeading: 'parent-category-heading-b',
      }];
      fixture.detectChanges();
  
      const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);
  
      expect(filterCategories.length).toEqual(1);
      expect(filterCategories[0].category.id).toEqual('parent-filter-id-a');
    });
  });

  describe('Filter Selected', () => {
    it('should add the selected filter id to the collection of selected filter keys', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
      component.filters = <any>[mockFilter]
      fixture.detectChanges();

      const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
      filterCategory.subCategorySelected.emit(<any>mockFilter);

      expect(component.selectedFilterIds).toContain('filter-id');
    });

    it('should emit the currently selected filter keys when the filter selection changes', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
      component.filters = <any>[mockFilter];
      const emits = [];
      component.selectionChanged.subscribe(value => emits.push(value));
      fixture.detectChanges();

      const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
      filterCategory.subCategorySelected.emit(<any>mockFilter);

      expect(emits[0]).toEqual(['filter-id']);
    });
  });

  describe('Filter Expanded', () => {
    it('should emit that the id of the filter that was expanded', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
      component.filters = <any>[mockFilter];
      const emits = [];
      component.itemExpanded.subscribe(value => emits.push(value));
      fixture.detectChanges();

      const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
      filterCategory.categoryExpanded.emit(<any>mockFilter);

      expect(emits[0]).toEqual('filter-id');
    });
  });

  describe('Filter Collapsed', () => {
    it('should emit that the id of the filter that was collapsed', () => {
      fixture = TestBed.createComponent(SearchFilterComponent);
      component = fixture.componentInstance;
      const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
      component.filters = <any>[mockFilter];
      const emits = [];
      component.itemCollapsed.subscribe(value => emits.push(value));
      fixture.detectChanges();

      const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
      filterCategory.categoryCollapsed.emit(<any>mockFilter);

      expect(emits[0]).toEqual('filter-id');
    });
  });
});
