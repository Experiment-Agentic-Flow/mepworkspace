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
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
