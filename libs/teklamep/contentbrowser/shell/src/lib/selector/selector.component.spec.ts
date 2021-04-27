/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { Store } from '@ngrx/store';
import { SelectorComponent } from './selector.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TreeViewState } from '../+state/content-browser.reducer';

describe('SelectorComponent', () => {
  let component: SelectorComponent;
  let fixture: ComponentFixture<SelectorComponent>;
  let contentBrowserFacade: ContentBrowserFacade;
  let store: MockStore<{
    TreeView: TreeViewState;
  }>;

  const testfilter = {
    id: 'testId',
    filterKey: 'testFilterKey',
    filterHeading: 'testFilterHeading',
    hasChildren: false,
  };

  const testKey = 'testKey';

  const mockedState = {
    TreeView: {
      isLoadingFilters: false,
      filterCategories: [testfilter],
      selectedFilterKeys: [testKey],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectorComponent],
      providers: [provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState }>>(Store) as MockStore<{
      TreeView: TreeViewState;
    }>;
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() =>{
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expand', () => {
    const testEvent = 'testEvent';
    const expectedResult = [testEvent];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    component.itemExpanded(testEvent);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
  });

  it('should collapse', () => {
    component.selectedFilterIds = ['testEvent1', 'testEvent2', 'testEvent3'];
    const expectedResult = ['testEvent1'];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    component.itemCollapsed('testEvent2');

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
  });

  it('change selection', () => {
    const testEvent = 'testEvent';

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    spyOn(contentBrowserFacade, 'updateFiltersCategories');
    component.selectionChanged(testEvent);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(testEvent);
    expect(contentBrowserFacade.updateFiltersCategories).toHaveBeenCalled();
  });

  it('change senection index', () => {
    component.selectedFilterIds = ['testEvent1', 'testEvent2', 'testEvent3'];
    const expectedResult = ['testEvent1'];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    component.selectionIndexChanged(1);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
  });
});
