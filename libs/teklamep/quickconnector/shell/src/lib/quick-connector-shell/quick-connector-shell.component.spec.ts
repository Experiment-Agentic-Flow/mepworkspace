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
import {
  SolutionsState,
  ErrorState
} from '../+state/quick-connector-shell.reducer';
import { DxDataGridModule, DxLoadPanelModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { HttpErrorResponse } from '@angular/common/http';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';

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
      error: null
    },
    Solutions: {
      solutions: [],
      selectedSolution: undefined,
      showRetrievingSolutionsLoading: false
    },
    ProductLines: {
      productLines: {}
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        QuickConnectorShellComponent,
        SolutionDetailsComponent,
        SolutionListComponent
      ],
      imports: [
        TeklamepSharedButtonsModule,
        TranslocoTestingModule,
        DxDataGridModule,
        DxLoadPanelModule,
        TeklamepSharedDataSharingModule
      ],
      providers: [
        ErrorHandlerService,
        provideMockStore({ initialState: mockedState }),
        {
          provide: 'discoveryApiUrl',
          useValue: ''
        },
        {
          provide: 'nsApiUrl',
          useValue: ''
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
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
      Solutions: { ...mockedState.Solutions, selectedSolution: null, showRetrievingSolutionsLoading:false }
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
        JSON.stringify(
          new HttpErrorResponse({ error: 'unauthorized', status: 401 })
        ),
        1, 1
      ],
      [
        new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        JSON.stringify(
          new HttpErrorResponse({ error: 'forbidden', status: 403 })
        ),
        1, 1
      ],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 0],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 0],
      [new HttpErrorResponse({ error: 'not acceptable', status: 406 }), undefined, 0, 1]
    )
    .it(
      'setError',
      (mockedError, expectedCurrentError, setErrorCodeCalledTimes, handleErrorCalledTimes) => {
        store.setState({
          ...mockedState,
          Error: { error: mockedError }
        });
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setErrorCode(param: string) {
            return param;
          }
        };
        spyOn(window[component.boundObjectName], 'setErrorCode').and.callFake(
          () => {}
        );
        spyOn((component as any).handlerService, 'handleError').and.callFake(
          () => {}
        );
        component.currentError = undefined;

        (component as any).setError();

        expect(component.currentError).toEqual(expectedCurrentError);
        expect(
          window[component.boundObjectName].setErrorCode
        ).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect(
          (component as any).handlerService.handleError
        ).toHaveBeenCalledTimes(handleErrorCalledTimes);
      }
    );

    using.cases(
      ['true', 1],
      ['true', 1],
      [undefined, 0],
    )
    .it(
      'primaryButtonMethod', (consentValue, expectedCallTimes) => {
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setDataSharingConsent(param: string) {
            return param;
          },
        };
        spyOn(window[component.boundObjectName], 'setDataSharingConsent');
        spyOn(sessionStorage, 'getItem').and.returnValue(consentValue);
    
        component.primaryButtonMethod();
  
        expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(expectedCallTimes);
      }
    );

    using.cases(
      ['true', 1],
      ['true', 1],
      [undefined, 0],
    )
    .it(
      'secondaryButtonMethod', (consentValue, expectedCallTimes) => {
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setDataSharingConsent(param: string) {
            return param;
          },
        };
        spyOn(window[component.boundObjectName], 'setDataSharingConsent');
        spyOn(sessionStorage, 'getItem').and.returnValue(consentValue);
    
        component.secondaryButtonMethod();
  
        expect(window[component.boundObjectName].setDataSharingConsent).toHaveBeenCalledTimes(expectedCallTimes);
      }
    );
});
