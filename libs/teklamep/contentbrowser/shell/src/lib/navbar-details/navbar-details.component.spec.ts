/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { NavbarDetailsComponent } from './navbar-details.component';
import { Store } from '@ngrx/store';
import { EntityState } from '../+state/content-browser.reducer';
import { RouterTestingModule } from '@angular/router/testing';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

describe('NavbarDetailsComponent', () => {
  let component: NavbarDetailsComponent;
  let fixture: ComponentFixture<NavbarDetailsComponent>;
  let store: MockStore<{
    Error: fromSharedState.ErrorState;
    Entity: EntityState;
  }>;

  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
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
      declarations: [NavbarDetailsComponent],
      imports: [RouterTestingModule],
      providers: [ErrorHandlerService, provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ Error: fromSharedState.ErrorState; Entity: EntityState }>>(Store) as MockStore<{
      Error: fromSharedState.ErrorState;
      Entity: EntityState;
    }>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NavbarDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set error', () => {
    var spy = spyOn(component as any, 'setError');

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('setError', async () => {
    component.backButtonDisabled = false;

    store.setState({
      ...mockedState,
      Error: {
        error: 'random-error',
        warning: { name: 'test', type: 'test' },
      },
    });

    expect(component.backButtonDisabled).toBeTruthy();
  });

  it('backButtonClick', () => {
    spyOn((component as any).router, 'navigate');
    spyOn((component as any).entityStore, 'dispatch');

    component.backButtonClick();

    expect((component as any).router.navigate).toHaveBeenCalledWith(['/selector']);
    expect((component as any).entityStore.dispatch).toHaveBeenCalledTimes(1);
  });
});
