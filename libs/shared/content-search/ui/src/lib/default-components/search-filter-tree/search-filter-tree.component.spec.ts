// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { FormsModule } from '@angular/forms';
// import { SearchFilterComponent } from './search-filter-tree.component';
// import { MockComponent } from 'ng-mocks';
// import { By } from '@angular/platform-browser';
// import { CategorySelectorComponent } from '../../custom-components/category-selector/category-selector.component';

// describe('SearchFilterComponent', () => {
//   let component: SearchFilterComponent;
//   let fixture: ComponentFixture<SearchFilterComponent>;

//   beforeEach(waitForAsync(() => {
//     TestBed.configureTestingModule({
//       declarations: [SearchFilterComponent, MockComponent(CategorySelectorComponent)],
//       imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), FormsModule],
//       providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
//     }).compileComponents();
//   }));

//   beforeEach(() => { });

//   it('should create', () => {
//     fixture = TestBed.createComponent(SearchFilterComponent);
//     component = fixture.componentInstance;
//     fixture.detectChanges();
//     expect(component).toBeTruthy();
//   });

//   it('should display a list of filter categories', () => {
//     fixture = TestBed.createComponent(SearchFilterComponent);
//     component = fixture.componentInstance;
//     component.filters = <any>[
//       { filterHeading: 'category-heading-a' },
//       { filterHeading: 'category-heading-b' }
//     ];
//     fixture.detectChanges();

//     const categories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(x => x.componentInstance as CategorySelectorComponent)

//     expect(categories.length).toEqual(2);
//   });

//   it('should display category dividers', () => {
//     fixture = TestBed.createComponent(SearchFilterComponent);
//     component = fixture.componentInstance;
//     component.filters = <any>[
//       { filterHeading: 'category-heading-a' },
//       { filterHeading: 'category-heading-b' }
//     ];
//     fixture.detectChanges();

//     const categoryDividers = fixture.debugElement.queryAll(By.css('.category-divider'));

//     expect(categoryDividers.length).toEqual(2);
//   });

//   it('should NOT display a category divider when there is only a single category', () => {
//     fixture = TestBed.createComponent(SearchFilterComponent);
//     component = fixture.componentInstance;
//     component.filters = <any>[
//       { filterHeading: 'category-heading-a' },
//     ];
//     fixture.detectChanges();

//     const categoryDividers = fixture.debugElement.queryAll(By.css('.category-divider'));

//     expect(categoryDividers.length).toEqual(0);
//   });

//   describe('Filters Datasource', () => {
//     it('should show the entire list of filters when there are no currently selected categories', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.filters = <any>[
//         {
//           id: 'filter-id-a',
//           filterHeading: 'category-heading-a',
//         },
//         {
//           id: 'filter-id-b',
//           filterHeading: 'category-heading-b',
//         }];
//       fixture.detectChanges();

//       const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);

//       expect(filterCategories.length).toEqual(2);
//     });

//     it('should show the last selected category that has children as the top most category', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.selectedFilterIds = ['parent-filter', 'child-filter-id'];
//       component.filters = <any>[
//         {
//           id: 'parent-filter-id-a',
//           filterHeading: 'parent-category-heading-a',
//           children: [
//             { id: 'child-filter-id', filterHeading: 'child-heading', hasChildren: true, children: [] }
//           ]
//         },
//         {
//           id: 'parent-filter-id-b',
//           filterHeading: 'parent-category-heading-b',
//         }];
//       fixture.detectChanges();

//       const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);

//       expect(filterCategories.length).toEqual(1);
//       expect(filterCategories[0].category.id).toEqual('child-filter-id');
//     });

//     it('should NOT show the last selected category as the top most category when the category has no further children', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.selectedFilterIds = ['parent-filter', 'child-filter-id'];
//       component.filters = <any>[
//         {
//           id: 'parent-filter-id-a',
//           filterHeading: 'parent-category-heading-a',
//           children: [
//             { id: 'child-filter-id', filterHeading: 'child-heading', hasChildren: false }
//           ]
//         },
//         {
//           id: 'parent-filter-id-b',
//           filterHeading: 'parent-category-heading-b',
//         }];
//       fixture.detectChanges();

//       const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);

//       expect(filterCategories.length).toEqual(1);
//       expect(filterCategories[0].category.id).toEqual('parent-filter-id-a');
//     });

//     it('should set filterCategories to the root item if the selectedFilter id is already in the filterCategories list, this is to allow for root items that have no children', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.selectedFilterIds = ['root-filter'];
//       component.filters = <any>[
//         {
//           id: 'root-filter',
//           filterHeading: 'root-filter',
         
//         }];
//       fixture.detectChanges();

//       const filterCategories = fixture.debugElement.queryAll(By.directive(CategorySelectorComponent)).map(e => e.componentInstance as CategorySelectorComponent);

//       expect(filterCategories.length).toEqual(1);
//       expect(filterCategories[0].category.id).toEqual('root-filter');
//     });
//   });

//   describe('Filter Selected', () => {
//     it('should add the selected filter id to the collection of selected filter keys', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
//       component.filters = <any>[mockFilter]
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(component.selectedFilterIds).toContain('filter-id');
//     });

//     it('should replace the last selected filter id in the collection with selected id if both are in the same filter category list', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.filters = <any>[
//         {
//           id: 'filter-1', filterHeading: 'category-heading-1', hasChildren: true, children: [
//             { id: 'child-1', filterHeading: 'child-heading-1' },
//             { id: 'child-2', filterHeading: 'child-heading-2' }
//           ]
//         }
//       ];
//       component.selectedFilterIds = ['child-1'];
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       const mockFilter = { id: 'child-2', filterHeading: 'child-heading-2' };
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(component.selectedFilterIds).toEqual(['child-2']);
//     });

//     it('should not replace the last selected filter id in the collection with selected id if both are not in the same filter category list', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       component.filters = <any>[
//         {
//           id: 'filter-1', filterHeading: 'category-heading-1', hasChildren: false, children: [
//             { id: 'child-1', filterHeading: 'child-heading-1' }
//           ]
//         },
//         {
//           id: 'filter-2', filterHeading: 'category-heading-2', hasChildren: true, children: [
//             { id: 'child-2', filterHeading: 'child-heading-2' },
//             { id: 'child-3', filterHeading: 'child-heading-3' }
//           ]
//         }
//       ];
//       component.selectedFilterIds = ['child-1'];
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       const mockFilter = { id: 'child-2', filterHeading: 'child-heading-2' };
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(component.selectedFilterIds).toEqual(['child-1', 'child-2']);
//     });

//     it('should emit the currently selected filter keys when the filter selection changes', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id']);
//     });

//     it('should auto-select single child when the filter selection changes', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = {
//         id: 'filter-id', filterHeading: 'category-heading-1', hasChildren: true, children: [
//           { id: 'child-1', filterHeading: 'child-heading-1' }
//         ]
//       }
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id', 'child-1']);
//     });

//     it('should auto-select single children when the filter selection changes', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = {
//         id: 'filter-id', filterHeading: 'category-heading-1', hasChildren: true, children: [
//           {
//             id: 'child-1', filterHeading: 'child-heading-1', hasChildren: true, children: [
//               { id: 'child-2', filterHeading: 'child-heading-2' }
//             ]
//           }
//         ]
//       }
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id', 'child-1', 'child-2']);
//     });

//     it('should NOT auto-select any child that has siblings when the filter selection changes', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = {
//         id: 'filter-id', filterHeading: 'category-heading-1', hasChildren: true, children: [
//           { id: 'child-1', filterHeading: 'child-heading-1' },
//           { id: 'child-2', filterHeading: 'child-heading-2' }
//         ]
//       }
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id']);
//     });

//     it('should NOT auto-select any child when the selected filter does not have chilren', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = {
//         id: 'filter-id', filterHeading: 'category-heading-1', hasChildren: false
//       }
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id']);
//     });

//     it('should NOT auto-select any child when the selected filter has no previously loaded children', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = {
//         id: 'filter-id', filterHeading: 'category-heading-1', hasChildren: true, children: undefined
//       }
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.selectionChanged.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.subCategorySelected.emit(<any>mockFilter);

//       expect(emits[0]).toEqual(['filter-id']);
//     });
//   });

//   describe('Filter Expanded', () => {
//     it('should emit that the id of the filter that was expanded', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.itemExpanded.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.categoryExpanded.emit(<any>mockFilter);

//       expect(emits[0]).toEqual('filter-id');
//     });
//   });

//   describe('Filter Collapsed', () => {
//     it('should emit that the id of the filter that was collapsed', () => {
//       fixture = TestBed.createComponent(SearchFilterComponent);
//       component = fixture.componentInstance;
//       const mockFilter = { id: 'filter-id', filterHeading: 'category-heading' };
//       component.filters = <any>[mockFilter];
//       const emits = [];
//       component.itemCollapsed.subscribe(value => emits.push(value));
//       fixture.detectChanges();

//       const filterCategory = fixture.debugElement.query(By.directive(CategorySelectorComponent)).componentInstance as CategorySelectorComponent;
//       filterCategory.categoryCollapsed.emit(<any>mockFilter);

//       expect(emits[0]).toEqual('filter-id');
//     });
//   });
// });