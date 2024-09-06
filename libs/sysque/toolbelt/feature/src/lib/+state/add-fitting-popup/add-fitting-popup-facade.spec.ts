/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFittingPopupFacade } from './add-fitting-popup-facade';
import { InitializeSystemInfo, sendClosePopupAction, setManageModeAction } from '../toolbelt.actions';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { ADD_FITTING_POPUP_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-popup-facade-interface';
import { selectManageMode } from '../tool-belt.selector';
import { SystemStateManager } from '../../../../../../toolbelt/utils/src/lib/system-state-manager.service';
import { GlobalConstants } from '../../constants/global-constants';

describe('AddFittingPopupFacade', () => {
  let store: MockStore;
  let facade: AddFittingPopupFacade;
  let stateManager: SystemStateManager;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AddFittingPopupFacade,
        provideMockStore(),
        { provide: ADD_FITTING_POPUP_FACADE_TOKEN, useValue: facade },
        { provide: SystemStateManager, useValue: { saveChanges: jest.fn() } },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(AddFittingPopupFacade);
    stateManager = TestBed.inject(SystemStateManager);
  });

  it('should dispatch InitializeSystemInfo action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.InitializeSystemInfo();
    expect(dispatchSpy).toHaveBeenCalledWith(InitializeSystemInfo());
  });

  it('should select manage mode from store', () => {
    const selectSpy = jest.spyOn(store, 'select');
    facade.selectManageMode();
    expect(selectSpy).toHaveBeenCalledWith(selectManageMode);
  });

  it('should dispatch setManageModeAction action with correct mode', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const testMode = true;
    facade.setManageModeAction(testMode);
    expect(dispatchSpy).toHaveBeenCalledWith(setManageModeAction({ mode: testMode }));
  });

  it('should dispatch sendClosePopupAction action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    facade.sendClosePopupAction();
    expect(dispatchSpy).toHaveBeenCalledWith(sendClosePopupAction());
  });

  it('should call saveChanges with GlobalConstants.Manage2Fitting and dispatch setManageModeAction with the correct mode', () => {
    const mode = true;
    const spy1 = jest.spyOn(stateManager, 'saveChanges');
    const spy2 = jest.spyOn(store, 'dispatch');

    facade.sendClosePopupActionForManageMode(mode);

    expect(spy1).toHaveBeenCalledWith(GlobalConstants.Manage2Fitting);
    expect(spy2).toHaveBeenCalledWith(setManageModeAction({ mode }));
  });
});
