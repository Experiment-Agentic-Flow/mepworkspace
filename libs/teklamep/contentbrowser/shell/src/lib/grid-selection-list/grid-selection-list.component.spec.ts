/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { GridSelectionListComponent } from './grid-selection-list.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TreeViewState } from '../+state/content-browser.reducer';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { Store } from '@ngrx/store';

describe('GridSelectionListComponent', () => {
  let component: GridSelectionListComponent;
  let fixture: ComponentFixture<GridSelectionListComponent>;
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
      declarations: [GridSelectionListComponent],
      imports: [RouterTestingModule],
      providers: [provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState }>>(Store) as MockStore<{
      TreeView: TreeViewState;
    }>;
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GridSelectionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
