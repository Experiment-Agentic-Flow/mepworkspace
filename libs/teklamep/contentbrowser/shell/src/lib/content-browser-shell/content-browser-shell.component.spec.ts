/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { ErrorState, UserInfoState } from '@hcworkspace/teklamep/shared/state';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { EntityState, TreeViewState } from '../+state/content-browser.reducer';
import { ContentBrowserShellComponent } from './content-browser-shell.component';

describe('ContentBrowserShellComponent', () => {
  let component: ContentBrowserShellComponent;
  let fixture: ComponentFixture<ContentBrowserShellComponent>;
  let errorService: ErrorHandlerService;
  let store: MockStore<{
    TreeView: TreeViewState;
    Error: ErrorState;
    UserInfo: UserInfoState;
    Entity: EntityState;
  }>;

  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: [],
      selectedFilterKeys: [],
    },
    UserInfo: {
      user: undefined,
    },
    Entity: {
      selectedEntity: undefined,
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContentBrowserShellComponent],
      providers: [ErrorHandlerService, provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<
      Store<{ TreeView: TreeViewState; Error: ErrorState; UserInfo: UserInfoState; Entity: EntityState }>
    >(Store) as MockStore<{
      TreeView: TreeViewState;
      Error: ErrorState;
      UserInfo: UserInfoState;
      Entity: EntityState;
    }>;
    errorService = TestBed.inject(ErrorHandlerService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentBrowserShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit', () => {
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setSelectedItem');
    spyOn((component as any).userInfoStore, 'dispatch');

    component.ngOnInit();

    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).userInfoStore.dispatch).toHaveBeenCalledTimes(1);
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
      test: 'test',
    };

    store.setState({
      ...mockedState,
      Entity: {
        selectedEntity: testObject,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeTruthy();
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('setSelectedItem empty object', () => {
    component.isPrimaryButtonEnabled = true;

    const testObject = {};

    store.setState({
      ...mockedState,
      Entity: {
        selectedEntity: testObject,
      },
    });

    expect(component.isPrimaryButtonEnabled).toBeFalsy();
    expect((component as any).selectedItem).toEqual(testObject);
  });

  it('close window', () => {
    component.closeWindow();
    // TODO: write test when function is finished
  });

  it('place item', () => {
    component.placeItem();
    // TODO: write test when function is finished
  });
});
