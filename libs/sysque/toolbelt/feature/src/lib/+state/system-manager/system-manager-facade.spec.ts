/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { GetVisibleInvisibleSystems } from './system-manager-actions';
import { SystemManagerFacade } from './system-manager-facade';
import { selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemManagerState } from './system-manager-reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';


describe('SystemManagerFacade', () => {
  let facade: SystemManagerFacade;
  let backendService: any;
  let store: MockStore<SystemManagerState>;
  let state: SystemManagerState;
  const initialState = {
    visibleInvisibleSystems: [],
}

  beforeEach(() => {
    backendService = { onShowWindow: jest.fn() };
    TestBed.configureTestingModule({
      imports: [],
      providers: [
          SystemManagerFacade,
          { provide: BackendService, useValue: backendService },
          provideMockStore({ initialState })],
  });

  store = TestBed.inject(MockStore);
    facade = new SystemManagerFacade(backendService, store);
    state = {
      visibleInvisibleSystems: []
  };
  store.setState(state);
  });

  it('should call backendService.onShowWindow when showWindow is called', () => {
    facade.showWindow();
    expect(backendService.onShowWindow).toHaveBeenCalled();
  });

  it('should dispatch GetVisibleInvisibleSystems action and select visibleInvisibleSystems from store when getVisibleInvisibleSystems is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    facade.getVisibleInvisibleSystems();
    expect(dispatchSpy).toHaveBeenCalledWith(GetVisibleInvisibleSystems());
    expect(selectSpy).toHaveBeenCalledWith(selectVisibleInvisibleSystems);
  });
});