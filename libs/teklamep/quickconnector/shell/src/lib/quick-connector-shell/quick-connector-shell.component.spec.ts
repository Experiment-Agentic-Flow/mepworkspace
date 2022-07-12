/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickConnectorShellComponent } from './quick-connector-shell.component';
import { SolutionDetailsComponent } from '../solution-details/solution-details.component';
import { SolutionListComponent } from '../solution-list/solution-list.component';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SolutionsState, ErrorState } from '../+state/quick-connector-shell.reducer';
import { DxDataGridModule, DxLoadPanelModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { HttpErrorResponse } from '@angular/common/http';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';
import { UserInfoState } from '@hcworkspace/teklamep/shared/state';
import { UserConfig } from '../user-config/user-config';
import { BehaviorSubject } from 'rxjs';

describe('QuickConnectorShellComponent', () => {
  let component: QuickConnectorShellComponent;
  let fixture: ComponentFixture<QuickConnectorShellComponent>;
  let errorService: ErrorHandlerService;
  let store: MockStore<{
    Solutions: SolutionsState;
    Error: ErrorState;
    userInfo: UserInfoState;
  }>;
  const mockedState = {
    Error: {
      error: null,
    },
    Solutions: {
      solutions: [],
      selectedSolution: undefined,
      showRetrievingSolutionsLoading: false,
    },
    ProductLines: {
      productLines: {},
    },
    userInfo: {
      user: undefined,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [QuickConnectorShellComponent, SolutionDetailsComponent, SolutionListComponent],
      imports: [
        TeklamepSharedButtonsModule,
        TranslocoTestingModule,
        DxDataGridModule,
        DxLoadPanelModule,
        TeklamepSharedDataSharingModule,
      ],
      providers: [
        ErrorHandlerService,
        IdentifyService,
        provideMockStore({ initialState: mockedState }),
        {
          provide: 'trimbleIdentityUrl',
          useValue: '',
        },
        {
          provide: 'discoveryApiUrl',
          useValue: '',
        },
        {
          provide: 'nsApiUrl',
          useValue: '',
        },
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
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    store = TestBed.inject<
      MockStore<{
        Solutions: SolutionsState;
        Error: ErrorState;
        userInfo: UserInfoState;
      }>
    >(MockStore);
    fixture = TestBed.createComponent(QuickConnectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    errorService = TestBed.inject(ErrorHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check if there is content or not', () => {
    store.setState({
      ...mockedState,
      Solutions: { ...mockedState.Solutions, selectedSolution: null, showRetrievingSolutionsLoading: false },
    });

    component.ngOnInit();

    expect(component.enablePrimaryButton).toEqual(false);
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
      [null, undefined, 0, 1],
      [undefined, undefined, 0, 1],
      ['error', undefined, 0, 1],
      [{ errorMessage: 'error' }, undefined, 0, 1],
      [
        new HttpErrorResponse({ error: 'unauthorized', status: 401 }),
        JSON.stringify(new HttpErrorResponse({ error: 'unauthorized', status: 401 })),
        1,
        1,
      ],
      [
        new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        JSON.stringify(new HttpErrorResponse({ error: 'forbidden', status: 403 })),
        1,
        1,
      ],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 0],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 0],
      [new HttpErrorResponse({ error: 'not acceptable', status: 406 }), undefined, 0, 1]
    )
    .it('setError', (mockedError, expectedCurrentError, setErrorCodeCalledTimes, handleErrorCalledTimes) => {
      store.setState({
        ...mockedState,
        Error: { error: mockedError },
      });
      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        setErrorCode(param: string) {
          return param;
        },
      };
      spyOn(window[component.boundObjectName], 'setErrorCode').and.callFake(() => {});
      spyOn((component as any).handlerService, 'handleError').and.callFake(() => {});
      component.currentError = undefined;

      (component as any).setError();

      expect(component.currentError).toEqual(expectedCurrentError);
      expect(window[component.boundObjectName].setErrorCode).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
      expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(handleErrorCalledTimes);
    });

  it('SetupGainsight', () => {
    const testUserDetials: UserDetails = {
      localization: 'en',
      email: 'test@mock.com',
      firstName: 'mockFirstName',
      id: 'mockId',
      lastName: 'mockLastName',
    };
    spyOn((component as any).identifyService, 'setupAptrinsic');

    store.setState({
      ...mockedState,
      userInfo: { ...mockedState.userInfo, user: testUserDetials },
    });
    spyOn((component as any).userInfoStore, 'dispatch');
    (component as any).setupGainsight();

    expect((component as any).identifyService.setupAptrinsic).toHaveBeenCalledWith(
      testUserDetials,
      IdentifyService.defaultQCAccount,
      'gainsightTestKey'
    );
    expect((component as any).userInfoStore.dispatch).toHaveBeenCalledTimes(1);
  });

  using
    .cases(['true', 1], ['true', 1], [undefined, 0])
    .it('pressConnect dataSharing', (consentValue, expectedCallTimes) => {
      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        setDataSharingConsent(param: string) {
          return param;
        },
      };
      spyOn(window[component.boundObjectName], 'setDataSharingConsent');
      component.consent = consentValue;

      component.pressConnect();

      expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(expectedCallTimes);
    });

  using
    .cases(['true', 1], ['true', 1], [undefined, 0])
    .it('closeWindow dataSharing', (consentValue, expectedCallTimes) => {
      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        setDataSharingConsent(param: string) {
          return param;
        },
      };
      spyOn(window[component.boundObjectName], 'setDataSharingConsent');
      component.consent = consentValue;

      component.closeWindow();

      expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(expectedCallTimes);
    });

  it('close window', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;

    component.closeWindow();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.alreadyClosed).toBeTruthy();
  });

  it('close window by place button', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;

    component.pressConnect();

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
});
