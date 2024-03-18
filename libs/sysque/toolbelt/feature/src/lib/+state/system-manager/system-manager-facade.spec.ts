/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { GetDisplayUnits, GetVisibleInvisibleSystems } from './system-manager-actions';
import { SystemManagerFacade } from './system-manager-facade';
import { selectDisplayUnits, selectVisibleInvisibleSystems } from './system-manager-selector';
import { DisplayUnit } from '../../models/annotation-settings';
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
      visibleInvisibleSystems: [],
      displayUnits: DisplayUnit.Imperial
  };
  store.setState(state);
  });

  it('should call backendService.onShowWindow when showWindow is called', () => {
    facade.showWindow();
    expect(backendService.onShowWindow).toHaveBeenCalled();
  });

  it('should dispatch GetDisplayUnits action when getDisplayUnits is called', () => {
    const dispatch = jest.spyOn(store, 'dispatch');
    facade.getDisplayUnits();
    expect(dispatch).toHaveBeenCalledWith(GetDisplayUnits());
  });

  it('should select displayUnits from store when getDisplayUnitsFromStore is called', () => {
    const select = jest.spyOn(store, 'select').mockReturnValue(of(DisplayUnit.Imperial));
    facade.getDisplayUnitsFromStore();
    expect(select).toHaveBeenCalledWith(selectDisplayUnits);
  });

  it('should dispatch GetVisibleInvisibleSystems action and select visibleInvisibleSystems from store when getVisibleInvisibleSystems is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    const unitType = 'Imperial';
    facade.getVisibleInvisibleSystems(unitType);
    expect(dispatchSpy).toHaveBeenCalledWith(GetVisibleInvisibleSystems({ unitType }));
    expect(selectSpy).toHaveBeenCalledWith(selectVisibleInvisibleSystems);
  });
});