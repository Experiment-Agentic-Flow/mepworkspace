/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { Store } from '@ngrx/store';
import { SelectorComponent } from './selector.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TreeViewState } from '../+state/content-browser.reducer';
import { RouterTestingModule } from '@angular/router/testing';
import { using } from 'jasmine-test-cases';
import { SharedContentSearchUiModule } from '@hcworkspace/shared/content-search/ui';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import { GridSelectionListComponent } from '../grid-selection-list/grid-selection-list.component';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { AptrinsicService, TeklamepSharedGainsightModule } from '@hcworkspace/teklamep/shared/gainsight';

describe('SelectorComponent', () => {
  let component: SelectorComponent;
  let fixture: ComponentFixture<SelectorComponent>;
  let contentBrowserFacade: ContentBrowserFacade;
  let store: MockStore<{
    TreeView: TreeViewState;
    Error: ErrorState;
  }>;

  const filtersMock = [
    {
      filterKey: 'manufacturers',
      filterHeading: 'Manufacturer',
      filterValue: 'manufacturers',
      hasChildren: true,
      id: 'manufacturer_id',
      children: [
        {
          filterHeading: 'Trimble Generic - Trimble Generic',
          filterKey: 'Trimble Generic - Trimble Generic',
          hasChildren: true,
          filterValue: 'Trimble Generic - Trimble Generic',
          id: 'c2b07b47-1e6a-f00a-81de-7ba6c0a8070f',
        },
        {
          filterHeading: 'Eaton Corporation - Crouse-Hinds',
          filterKey: 'Eaton Corporation - Crouse-Hinds',
          hasChildren: true,
          filterValue: 'Eaton Corporation - Crouse-Hinds',
          id: 'f2dd7512-2ca0-0a9d-2548-8f6899c95259',
        },
        {
          filterHeading: 'General Electric Company - GE',
          filterKey: 'General Electric Company - GE',
          hasChildren: true,
          filterValue: 'General Electric Company - GE',
          id: '43cd45eb-7e83-7789-6251-5c232b62bfb1',
        },
      ],
    },
    {
      filterKey: 'categories',
      filterHeading: 'Category',
      filterValue: 'categories',
      hasChildren: true,
      id: 'category_id',
      children: [
        {
          filterHeading: 'Lighting',
          filterKey: 'Lighting',
          hasChildren: false,
          filterValue: 'Lighting',
          id: 'a2b816b6-8c33-2190-b67a-f7cf81e38c48',
        },
        {
          filterHeading: 'Grounding & Bonding',
          filterKey: 'Grounding & Bonding',
          hasChildren: true,
          filterValue: 'Grounding & Bonding',
          id: 'ad4c1a04-a8c7-8abd-e2ea-238d52166770',
        },
        {
          filterHeading: 'Electrical Equipment',
          filterKey: 'Electrical Equipment',
          hasChildren: true,
          filterValue: 'Electrical Equipment',
          id: '85938bf7-e13f-2dbc-06c8-da1b76e78424',
        },
        {
          filterHeading: 'Conduit Systems',
          filterKey: 'Conduit Systems',
          hasChildren: true,
          filterValue: 'Conduit Systems',
          id: '2f404023-26bb-dd32-dc9b-e7876f2f8176',
        },
        {
          filterHeading: 'Pipe Fittings',
          filterKey: 'Pipe Fittings',
          hasChildren: true,
          filterValue: 'Pipe Fittings',
          id: '696b969b-9fd7-67c6-57ab-02821e5265b3',
        },
      ],
    },
  ];

  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: filtersMock,
      selectedFilterKeys: [],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectorComponent, GridSelectionListComponent],
      imports: [RouterTestingModule, SharedContentSearchUiModule, TeklamepSharedGainsightModule],
      providers: [
        provideMockStore({ initialState: mockedState }),
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
      ],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState; Error: ErrorState }>>(Store) as MockStore<{
      TreeView: TreeViewState;
      Error: ErrorState;
    }>;
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
    TestBed.inject(AptrinsicService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initialize with selection', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: filtersMock,
        selectedFilterKeys: [filtersMock[1].id, filtersMock[1].children[0].id],
      },
    });
    const spy = spyOn(contentBrowserFacade, 'loadManufacturersAndDisciplines').and.callFake(() => {});

    component.ngOnInit();

    expect(component.selectedFilterIds).toEqual([filtersMock[1].id, filtersMock[1].children[0].id]);
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('initialize without selection', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: [],
        selectedFilterKeys: [],
      },
    });
    const spy = spyOn(contentBrowserFacade, 'loadManufacturersAndDisciplines').and.callFake(() => {});
    const aptrinsicSpy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(aptrinsicSpy).toHaveBeenCalledWith(AptrinsicConstants.openedViaCatalogButton, {});
  });

  it('initialize with edit mode', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: [],
        selectedFilterKeys: [],
      },
    });
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue('someTrimbleId');
    const spy = spyOn(contentBrowserFacade, 'InitializeEditMode').and.callFake(() => {});
    const setErrorSpy = spyOn(component as any, 'setError').and.callFake(() => {});
    const aptrinsicSpy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(setErrorSpy).toHaveBeenCalledTimes(1);
    expect(aptrinsicSpy).toHaveBeenCalledWith(AptrinsicConstants.openedViaEditButton, {});
  });

  it('initialize with preselected component group', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: [],
        selectedFilterKeys: [],
      },
    });
    spyOnProperty(UserConfig, 'PreselectedComponentGroup', 'get').and.returnValue('someComponentGroup');
    const spy = spyOn(contentBrowserFacade, 'LoadPreselectedComponentGroup').and.callFake(() => {});
    const setErrorSpy = spyOn(component as any, 'setError').and.callFake(() => {});
    const aptrinsicSpy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(setErrorSpy).toHaveBeenCalledTimes(1);
    expect(aptrinsicSpy).toHaveBeenCalledWith(AptrinsicConstants.openedViaComponentGroupButton, {});
  });

  it('initialize with preselected product type', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: [],
        selectedFilterKeys: [],
      },
    });
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue('someProductType');
    const spy = spyOn(contentBrowserFacade, 'LoadPreselectedProductType').and.callFake(() => {});
    const setErrorSpy = spyOn(component as any, 'setError').and.callFake(() => {});
    const aptrinsicSpy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(setErrorSpy).toHaveBeenCalledTimes(1);
    expect(aptrinsicSpy).toHaveBeenCalledWith(AptrinsicConstants.openedViaSpecificCategoryButton, {});
  });

  it('should expand', () => {
    const testEvent = 'testEvent';
    const expectedResult = [testEvent];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    spyOn(component as any, 'trackSelectedOption');

    component.itemExpanded(testEvent);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
    expect((component as any).trackSelectedOption).toHaveBeenCalledTimes(1);
  });

  it('should collapse', () => {
    component.selectedFilterIds = ['testEvent1', 'testEvent2', 'testEvent3'];
    const expectedResult = ['testEvent1'];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    component.itemCollapsed('testEvent2');

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
  });

  it('change selection', () => {
    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: filtersMock,
        selectedFilterKeys: [filtersMock[1].id],
      },
    });

    spyOn(contentBrowserFacade, 'updateSelectedFilters').and.callFake(() => {});
    spyOn(component as any, 'trackSelectedOption').and.callFake(() => {});

    component.selectionChanged([filtersMock[1].children[1].id]);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledTimes(1);
    expect((component as any).trackSelectedOption).toHaveBeenCalledTimes(1);
  });

  using
    .cases([{ error: 'errorMock' }, 2], [{ error: undefined }, 0])
    .it('set error', (errorState, expectedDisableCalls) => {
      spyOn(component, 'disableUiInteractions');
      store.setState({
        ...mockedState,
        Error: errorState,
      });

      (component as any).setError();

      expect(component.disableUiInteractions).toHaveBeenCalledTimes(expectedDisableCalls);
    });

  it('trackSelectedOption', () => {
    const selectionId = 'someId';
    const heading = 'heading';
    component.filterCategories = [
      { filterHeading: heading, id: selectionId, filterKey: 'someKey', hasChildren: false },
    ];

    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    (component as any).trackSelectedOption([selectionId]);

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicConstants.selectOptionInTreeView(heading),
      {}
    );
  });

  it('disableUiInteractions', () => {
    component.filterCategories = [{ filterHeading: 'heading', filterKey: 'key', hasChildren: true, id: 'id' }];
    component.showLoadingScreenOnTreeView = false;

    component.disableUiInteractions();

    expect(component.filterCategories).toEqual([]);
    expect(component.showLoadingScreenOnTreeView).toEqual(true);
  });
});
