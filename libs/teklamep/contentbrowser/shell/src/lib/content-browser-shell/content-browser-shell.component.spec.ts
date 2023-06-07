/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { EntityState, TreeViewState } from '../+state/content-browser.reducer';
import { ContentBrowserShellComponent } from './content-browser-shell.component';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { BehaviorSubject, of } from 'rxjs';
import { AdditionalFilter, ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SearchFilter } from '@hcworkspace/teklamep/shared/search-bar';
describe('ContentBrowserShellComponent', () => {
  let component: ContentBrowserShellComponent;
  let fixture: ComponentFixture<ContentBrowserShellComponent>;
  let errorService: ErrorHandlerService;
  let store: MockStore<{
    TreeView: TreeViewState;
    Error: ErrorState;
    Entity: EntityState;
  }>;
  let contentBrowserFacade: ContentBrowserFacade;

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
          filterHeading: undefined,
          filterKey: undefined,
          hasChildren: undefined,
          filterValue: undefined,
          id: undefined,
        },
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
    Entity: {
      editEntity: undefined,
      selectedEntity: undefined,
      filters: undefined,
      isViewCreated: false,
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TeklamepSharedDataSharingModule, HttpClientTestingModule],
      declarations: [ContentBrowserShellComponent],
      providers: [
        ErrorHandlerService,
        ContentDataService,
        { provide: 'topazV3ApiUrl', useValue: 'mockedURL' },
        { provide: 'predefinedServiceUrl', useValue: 'mockedURL' },
        provideMockStore({ initialState: mockedState }),
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
            shouldTrackData: (param) => {},
          },
        },
        {
          provide: 'gainsightKey',
          useValue: 'gainsightTestKey',
        },
        IdentifyService,
      ],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState; Error: ErrorState; Entity: EntityState }>>(
      Store
    ) as MockStore<{
      TreeView: TreeViewState;
      Error: ErrorState;
      Entity: EntityState;
    }>;
    window['newrelic'] = { noticeError: () => {} };
    errorService = TestBed.inject(ErrorHandlerService);
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
    fixture = TestBed.createComponent(ContentBrowserShellComponent);
    TestBed.inject(AptrinsicService);
    TestBed.inject(IdentifyService);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

    component.ngOnInit();

    expect(component.selectedFilterIds).toEqual([filtersMock[1].id, filtersMock[1].children[0].id]);
  });

  it('ngOnInit - clear cache', () => {
    const trimbleIdMock = 'testId';
    expect(component.primaryButtonTextName).toEqual('place');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleIdMock);
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue('some');
    spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(true);
    spyOnProperty(UserConfig, 'ClearCache').and.returnValue(true);
    spyOn((component as any).cacheService, 'clearCache');
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect(component.primaryButtonTextName).toEqual('edit');
    expect(component.trimbleIdForEdit).toEqual(trimbleIdMock);
    expect(component.navbarDisabled).toEqual(true);
    expect((component as any).cacheService.clearCache).toHaveBeenCalledTimes(1);
  });

  it('ngOnInit - edit mode', () => {
    const trimbleIdMock = 'testId';
    expect(component.primaryButtonTextName).toEqual('place');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleIdMock);
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue('some');
    spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(true);
    spyOnProperty(UserConfig, 'ClearCache').and.returnValue(false);
    spyOn((component as any).cacheService, 'clearCache');
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect(component.primaryButtonTextName).toEqual('edit');
    expect(component.trimbleIdForEdit).toEqual(trimbleIdMock);
    expect(component.navbarDisabled).toEqual(true);
    expect((component as any).cacheService.clearCache).toHaveBeenCalledTimes(0);
  });

  it('ngOnInit - disabled navbar on given productType and is not on edit mode', () => {
    component.navbarDisabled = false;
    expect(component.primaryButtonTextName).toEqual('place');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue('some');
    spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(false);
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect(component.primaryButtonTextName).toEqual('place');
    expect(component.navbarDisabled).toEqual(true);
  });

  it('setupDataSharing', () => {
    let emittedConsent = undefined;
    (component as any).gainsightHelper.consent = new BehaviorSubject(true);
    (component as any).gainsightHelper.consent.subscribe((consent: any) => (emittedConsent = consent));
    const spy = spyOn((component as any).gainsightHelper, 'setupDataSharing');

    (component as any).setupDataSharing();

    expect(spy).toHaveBeenCalled();
    expect(emittedConsent).toBeTruthy();
  });

  using
    .cases(
      [null, null, 0, 0, 0],
      [undefined, undefined, 0, 0, 0],
      ['error', 'warning', 0, 1, 1],
      [{ errorMessage: 'error' }, { name: 'test', type: 'test' }, 0, 1, 1],
      [new HttpErrorResponse({ error: 'unauthorized', status: 401 }), { name: 'test', type: 'test' }, 1, 1, 1],
      [new HttpErrorResponse({ error: 'forbidden', status: 403 }), undefined, 1, 1, 0],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), { name: 'test', type: 'test' }, 0, 1, 1]
    )
    .it(
      'set error',
      (mockedError, mockedWarning, setErrorCodeCalledTimes, handleErrorCallTimes, toggleWarningCallTimes) => {
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setErrorCode(param: string) {
            return param;
          },
        };
        spyOn(window[component.boundObjectName], 'setErrorCode');
        spyOn((component as any).handlerService, 'handleError');
        spyOn((component as any).handlerService, 'toggleWarning');
        spyOn(window['newrelic'], 'noticeError');
        (component as any).currentError = undefined;

        store.setState({
          ...mockedState,
          Error: { error: mockedError, warning: mockedWarning },
        });

        expect(window[component.boundObjectName].setErrorCode).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(handleErrorCallTimes);
        expect((component as any).handlerService.toggleWarning).toHaveBeenCalledTimes(toggleWarningCallTimes);
        expect(window['newrelic'].noticeError).toHaveBeenCalledTimes(toggleWarningCallTimes);
      }
    );

  it('set error without bound object', () => {
    component.boundObjectName = 'bndObjName';
    window['TEST'] = {
      setErrorCode(param: string) {
        return param;
      },
    };
    spyOn(window['TEST'], 'setErrorCode');
    spyOn((component as any).handlerService, 'handleError');
    (component as any).currentError = undefined;

    store.setState({
      ...mockedState,
      Error: {
        error: new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        warning: { name: 'test', type: 'test' },
      },
    });

    expect(window['TEST'].setErrorCode).toHaveBeenCalledTimes(0);
    expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(1);
  });

  it('getAdditionalParametersForNewRelic', () => {
    const testProperties: FilterProperties = {
      componentGroup: 'someComponentGroup',
      discipline: 'someDiscipline',
      manufacturers: ['manufacturer1', 'manufacturer2'],
      productType: 'someProductType',
      additionalFilters: [
        new AdditionalFilter('someName1', '', null, 0, ['someValue1', 'someValue2']),
        new AdditionalFilter('someName2', '', null, 0, 'someValue3'),
      ],
    };

    component.trimbleIdForEdit = 'someId';
    (component as any).filterProperties = testProperties;

    const result = (component as any).getAdditionalParametersForNewRelic();

    expect(result).toEqual({
      errorType: 'warning',
      issuedId: 'someId',
      manufacturer: 'manufacturer1,manufacturer2',
      discipline: 'someDiscipline',
      componentGroup: 'someComponentGroup',
      productType: 'someProductType',
      someName1: 'someValue1,someValue2',
      someName2: 'someValue3',
    });
  });

  it('getAdditionalParametersForNewRelic - not edit mode', () => {
    component.trimbleIdForEdit = undefined;

    const result = (component as any).getAdditionalParametersForNewRelic();

    expect(result).toEqual({
      errorType: 'warning',
    });
  });

  it('setSelectedItem defined object', () => {
    component.isPrimaryButtonEnabled = false;

    const testObject = {
      componentId: 'test',
    };

    store.setState({
      ...mockedState,
      Entity: {
        ...mockedState.Entity,
        selectedEntity: testObject,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeTruthy();
    expect(component.parsedValue).toContain(testObject.componentId);
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('setSelectedItem defined object else case', () => {
    component.isPrimaryButtonEnabled = false;
    const windowParent = window.parent;
    (window as any).parent = window.self;

    const testObject = {
      componentId: 'test',
    };

    store.setState({
      ...mockedState,
      Entity: {
        ...mockedState.Entity,
        selectedEntity: testObject,
      },
    });

    (window as any).parent = windowParent;

    expect(component.isPrimaryButtonEnabled).toBeTruthy();
    expect(component.parsedValue).toContain(testObject.componentId);
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('setSelectedItem empty object', () => {
    component.isPrimaryButtonEnabled = true;

    const testObject = {};

    store.setState({
      ...mockedState,
      Entity: {
        editEntity: undefined,
        selectedEntity: testObject,
        filters: undefined,
        isViewCreated: true,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeFalsy();
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('setSelectedItem object with display text', () => {
    component.isPrimaryButtonEnabled = true;

    const testObject = {
      componentId: 'test',
      displayText: 'test',
    };

    store.setState({
      ...mockedState,
      Entity: {
        editEntity: undefined,
        selectedEntity: testObject,
        filters: undefined,
        isViewCreated: true,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeFalsy();
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('setSelectedItem null object', () => {
    component.isPrimaryButtonEnabled = true;

    const testObject = { componentId: 'id' };

    store.setState({
      ...mockedState,
      Entity: {
        editEntity: undefined,
        selectedEntity: testObject,
        filters: undefined,
        isViewCreated: true,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeTruthy();
    expect((component as any).selectedItem).toEqual(testObject);
    expect(component.parsedValue).toEqual('{"trimble_id":"id"}');
  });

  it('change selection index', fakeAsync(() => {
    component.selectedFilterIds = ['testEvent1', 'testEvent2', 'testEvent3'];
    const expectedResult = ['testEvent1'];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    spyOn(contentBrowserFacade, 'changeSelectedEntity');
    spyOn((component as any).router, 'navigate').and.returnValue(Promise.resolve());
    component.selectionIndexChanged(1);

    tick(10);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
    expect(contentBrowserFacade.changeSelectedEntity).toHaveBeenCalledWith({});
    expect((component as any).router.navigate).toHaveBeenCalledWith(['/selector']);
  }));

  [
    { index: 0, facadeFunction: 'LoadPreselectedManufacturer' },
    { index: 1, facadeFunction: 'LoadPreselectedProductType' },
    { index: 2, facadeFunction: 'LoadPreselectedComponentGroup' },
  ].forEach((args) => {
    it('test group function', () => {
      const input = 'input';

      const spy = spyOn((component as any).contentBrowserFacade, args.facadeFunction);

      component.groups[args.index].callFunction(input);

      expect(spy).toHaveBeenCalledWith(input);
    });
  });

  it('search without filters and emptySearch results', async () => {
    const searchValue = 'search';
    const searchItems: SearchFilter[] = [];

    spyOn((component as any).dataService, 'getAllSearchComponents').and.returnValue(of([]));

    const result = await component.search(searchValue, searchItems).toPromise();

    expect((component as any).dataService.getAllSearchComponents).toHaveBeenCalledWith(searchValue, []);
    expect(result).toEqual([]);
  });

  it('search without filters and valid results', async () => {
    const searchValue = 'manu';
    const searchItems: SearchFilter[] = [];
    const searchComponents = [
      {
        product: {
          manufacturerName: 'manufacturer',
        },
      },
      {
        product: {
          manufacturerName: 'otherManufacturer',
        },
      },
      {
        product: {
          manufacturerName: 'otherManufacturer',
        },
      },
      {
        product: {
          manufacturerName: 'notValid',
        },
      },
    ];

    spyOn((component as any).dataService, 'getAllSearchComponents').and.returnValue(of(searchComponents));

    const result = await component.search(searchValue, searchItems).toPromise();

    expect((component as any).dataService.getAllSearchComponents).toHaveBeenCalledWith(searchValue, []);
    expect(result.length).toEqual(1);
    expect(result[0].values.length).toEqual(2);
    expect(result[0].values[0].value).toEqual('manufacturer');
    expect(result[0].values[1].value).toEqual('otherManufacturer');
  });

  it('search with filters', async () => {
    const searchValue = 'manu';
    const searchItems: SearchFilter[] = [
      {
        filterProperty: 'property',
        selectedValue: 'selectedValue',
        items: [],
        placeholder: 'placeholder',
      },
      {
        filterProperty: 'property',
        selectedValue: undefined,
        items: [],
        placeholder: 'placeholder',
      },
    ];

    spyOn((component as any).dataService, 'getAllSearchComponents').and.returnValue(of([]));

    const result = await component.search(searchValue, searchItems).toPromise();

    expect((component as any).dataService.getAllSearchComponents).toHaveBeenCalledWith(searchValue, [
      { property: 'property', values: ['selectedValue'] },
    ]);
    expect(result).toEqual([]);
  });

  it('select search option', () => {
    const event = {
      callFunction: (string: string) => {
        return string;
      },
      value: 'test',
    };

    spyOn(event, 'callFunction');

    component.selectSearchOption(event);

    expect(event.callFunction).toHaveBeenCalledTimes(1);
    expect(event.callFunction).toHaveBeenCalledWith(event.value);
  });

  it('close window', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;
    component.consent = 'false';

    component.closeWindow();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.alreadyClosed).toBeTruthy();
  });

  it('close window by place button', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;
    component.consent = 'false';

    component.closeWindowByPlacing();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.alreadyClosed).toBeTruthy();
  });

  [
    { alreadyClosedState: false, expectedCallTimes: 1 },
    { alreadyClosedState: true, expectedCallTimes: 0 },
  ].forEach((args) => {
    it('beforeUnloadHandler', () => {
      const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
      component.alreadyClosed = args.alreadyClosedState;

      component.beforeUnloadHandler();

      expect(spy).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
  });

  [
    { preselectedProductType: 'some', isEditMode: false, expectedNavBarDis: true },
    { preselectedProductType: '', isEditMode: false, expectedNavBarDis: false },
    { preselectedProductType: '', isEditMode: true, expectedNavBarDis: true },
  ].forEach((args) => {
    it('init when layout is changing', () => {
      spyOn((component as any).handlerService, 'resetErrorsAndWarnings');
      spyOn(contentBrowserFacade, 'resetErrorsAndWarnings');
      spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue(args.preselectedProductType);
      spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(args.isEditMode);

      (component as any).initwhenLayoutIsChanging();

      expect(component.navbarDisabled).toBe(args.expectedNavBarDis);
      expect((component as any).handlerService.resetErrorsAndWarnings).toHaveBeenCalledTimes(1);
      expect(contentBrowserFacade.resetErrorsAndWarnings).toHaveBeenCalledTimes(1);
    });
  });
});
