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
import { BehaviorSubject } from 'rxjs';
import { MockComponent } from 'ng-mocks';

describe('QuickConnectorShellComponent', () => {
  let component: QuickConnectorShellComponent;
  let fixture: ComponentFixture<QuickConnectorShellComponent>;
  let errorService: ErrorHandlerService;
  let store: MockStore<{
    Solutions: SolutionsState;
    Error: ErrorState;
  }>;
  const mockedState = {
    Error: {
      error: null,
    },
    Solutions: {
      solutions: [],
      solutionsWithDescriptions: [],
      selectedSolution: undefined,
      showRetrievingSolutionsLoading: false,
    },
    ProductLines: {
      productLines: {},
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        QuickConnectorShellComponent,
        MockComponent(SolutionDetailsComponent),
        MockComponent(SolutionListComponent),
      ],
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

  xit('close window by place button', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;

    component.pressConnect();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.alreadyClosed).toBeTruthy();
  });

  xit('close window', () => {
    const spy = spyOn((component as any).aptrinsicService, 'aptrinsicTrack');
    component.alreadyClosed = false;
    component.consent = 'false';

    component.closeWindow();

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
    { selectedSolution: { nodeSolutionJson: '', uniqueArticleData: [] }, expectedCallTimes: 1 },
    { selectedSolution: undefined, expectedCallTimes: 0 },
  ].forEach((args) => {
    it('onEnterKeydownHandler', () => {
      component.boundObjectName = 'bndObjName';
      window[component.boundObjectName] = {
        getSelectionResult(value: string) {
          return value;
        }
      };
      component.selectedSolution = args.selectedSolution;
      var connectMethodSpy = spyOn(component, 'pressConnect');
      var buttonMethodSpy = spyOn(window[component.boundObjectName], component.boundMethodNamePrimaryButton);

      component.onEnterKeydownHandler();

      expect(connectMethodSpy).toHaveBeenCalledTimes(args.expectedCallTimes);
      expect(buttonMethodSpy).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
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

  it('initializeWhenLayoutIsChanged', () => {
    spyOn((component as any).handlerService, 'resetErrorsAndWarnings');
    spyOn((component as any).storeSolutions, 'dispatch');

    component.initializeWhenLayoutIsChanged();

    expect((component as any).handlerService.resetErrorsAndWarnings).toHaveBeenCalledTimes(1);
    expect((component as any).storeSolutions.dispatch).toHaveBeenCalledTimes(2);
  });
});
