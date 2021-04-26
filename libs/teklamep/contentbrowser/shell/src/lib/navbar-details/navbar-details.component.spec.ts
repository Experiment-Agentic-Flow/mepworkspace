/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { NavbarDetailsComponent } from './navbar-details.component';
import { Store } from '@ngrx/store';

describe('NavbarDetailsComponent', () => {
  let component: NavbarDetailsComponent;
  let fixture: ComponentFixture<NavbarDetailsComponent>;
  let store: MockStore<{
    ErrorState: fromSharedState.ErrorState;
  }>;

  const mockedState = {
    ErrorState: {
      error: undefined,
      warning: undefined
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NavbarDetailsComponent ],
      providers: [provideMockStore({initialState: mockedState})]
    })
    .compileComponents();
    store = TestBed.inject<Store<{ ErrorState: fromSharedState.ErrorState }>>(Store) as MockStore<{
      ErrorState: fromSharedState.ErrorState;
    }>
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
    var spy = spyOn((component as any), "setError");

    component.ngOnInit();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
