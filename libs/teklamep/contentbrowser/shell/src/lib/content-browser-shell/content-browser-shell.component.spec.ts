/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { ErrorState, UserInfoState } from '@hcworkspace/teklamep/shared/state';
import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { EntityState, TreeViewState } from '../+state/content-browser.reducer';
import { ContentBrowserShellComponent } from './content-browser-shell.component';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { BehaviorSubject } from 'rxjs';
describe('ContentBrowserShellComponent', () => {
  let component: ContentBrowserShellComponent;
  let fixture: ComponentFixture<ContentBrowserShellComponent>;
  let errorService: ErrorHandlerService;
  let store: MockStore<{
    TreeView: TreeViewState;
    Error: ErrorState;
    userInfo: UserInfoState;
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
    userInfo: {
      user: undefined,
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
      imports: [RouterTestingModule, TeklamepSharedDataSharingModule],
      declarations: [ContentBrowserShellComponent],
      providers: [
        ErrorHandlerService,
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
    store = TestBed.inject<
      Store<{ TreeView: TreeViewState; Error: ErrorState; userInfo: UserInfoState; Entity: EntityState }>
    >(Store) as MockStore<{
      TreeView: TreeViewState;
      Error: ErrorState;
      userInfo: UserInfoState;
      Entity: EntityState;
    }>;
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

  it('ngOnInit', () => {
    const trimbleIdMock = 'testId';
    expect(component.primaryButtonTextName).toEqual('place');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    //spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleIdMock);
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue(true);
    spyOnProperty(UserConfig, 'CommonProperties', 'get').and.returnValue(false);
    spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(true);
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    //expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect(component.primaryButtonTextName).toEqual('edit');
    expect(component.trimbleIdForEdit).toEqual(trimbleIdMock);
    expect(component.navbarDisabled).toEqual(true);
  });

  it('ngOnInit - disabled navbar on given productType', () => {
    component.navbarDisabled = false;
    const trimbleIdMock = 'testId';
    expect(component.primaryButtonTextName).toEqual('place');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    //spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleIdMock);
    spyOnProperty(UserConfig, 'PreselectedProductType', 'get').and.returnValue(true);
    spyOnProperty(UserConfig, 'CommonProperties', 'get').and.returnValue(true);
    spyOnProperty(UserConfig, 'IsEditMode', 'get').and.returnValue(true);
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    //expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect(component.primaryButtonTextName).toEqual('edit');
    expect(component.trimbleIdForEdit).toEqual(trimbleIdMock);
    expect(component.navbarDisabled).toEqual(false);
  });

  it('SetupGainsight', () => {
    const testUserDetials: UserDetails = {
      localization: 'en',
      email: 'test@mock.com',
      firstName: 'mockFirstName',
      id: 'mockId',
      lastName: 'mockLastName',
    };
    spyOn((component as any).userInfoStore, 'dispatch');
    spyOn((component as any).identifyService, 'setupAptrinsic');

    store.setState({
      ...mockedState,
      userInfo: { ...mockedState.userInfo, user: testUserDetials },
    });

    (component as any).setupGainsight();

    expect((component as any).identifyService.setupAptrinsic).toHaveBeenCalledWith(
      testUserDetials,
      IdentifyService.defaultCBAccount,
      'gainsightTestKey'
    );
    expect((component as any).userInfoStore.dispatch).toHaveBeenCalledTimes(1);
  });

  using
    .cases(['true', 0, 1], ['false', 0, 0], ['', 1, 0])
    .it('setupDataSharing', (consentValue, showModalCalls, gainsightCalls) => {
      spyOnProperty(UserConfig, 'Consent', 'get').and.returnValue(consentValue);

      spyOn((component as any).dataSharingService, 'showModal');

      var spy = spyOn(component as any, 'setupGainsight');

      (component as any).setupDataSharing();

      expect(spy).toHaveBeenCalledTimes(gainsightCalls);
      expect((component as any).dataSharingService.showModal).toHaveBeenCalledTimes(showModalCalls);
    });

  using.cases([true, 1], [false, 0]).it('setupDataSharing consent subscribe', (consentValue, gainsightCalls) => {
    spyOnProperty(UserConfig, 'Consent', 'get').and.returnValue('false');
    (component as any).dataSharingService.consent = new BehaviorSubject(consentValue);

    var setupSpy = spyOn(component as any, 'setupGainsight');
    spyOn((component as any).aptrinsicService, 'shouldTrackData');

    (component as any).setupDataSharing();

    expect(setupSpy).toHaveBeenCalledTimes(gainsightCalls);
    expect((component as any).aptrinsicService.shouldTrackData).toHaveBeenCalledWith(consentValue);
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
        (component as any).currentError = undefined;

        store.setState({
          ...mockedState,
          Error: { error: mockedError, warning: mockedWarning },
        });

        expect(window[component.boundObjectName].setErrorCode).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(handleErrorCallTimes);
        expect((component as any).handlerService.toggleWarning).toHaveBeenCalledTimes(toggleWarningCallTimes);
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

  it('change selection index', () => {
    component.selectedFilterIds = ['testEvent1', 'testEvent2', 'testEvent3'];
    const expectedResult = ['testEvent1'];

    spyOn(contentBrowserFacade, 'updateSelectedFilters');
    spyOn(contentBrowserFacade, 'changeSelectedEntity');
    spyOn((component as any).router, 'navigate').and.callFake(() => {});
    component.selectionIndexChanged(1);

    expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledWith(expectedResult);
    expect(contentBrowserFacade.changeSelectedEntity).toHaveBeenCalledWith({});
    expect((component as any).router.navigate).toHaveBeenCalledWith(['/selector']);
  });

  it('close window', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;
    component.consent = 'false';

    component.closeWindow();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.alreadyClosed).toBeTruthy();
  });

  it('close window with consent set', () => {
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setDataSharingConsent(param: string) {
        return param;
      },
    };
    spyOn(window[component.boundObjectName], 'setDataSharingConsent');
    component.consent = 'true';
    component.alreadyClosed = false;

    component.closeWindow();

    expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(1);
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

  it('close window by placing with consent set', () => {
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setDataSharingConsent(param: string) {
        return param;
      },
    };
    spyOn(window[component.boundObjectName], 'setDataSharingConsent');
    component.alreadyClosed = false;
    component.consent = 'true';

    component.closeWindowByPlacing();

    expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(1);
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
});
