/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { GetReturnCodeAfterExport, GetVisibleInvisibleSystems } from './system-manager-actions';
import { SystemManagerFacade } from './system-manager-facade';
import { selectExportReturnCodes, selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemManagerState } from './system-manager-reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

describe('SystemManagerFacade', () => {
  let facade: SystemManagerFacade;
  let backendService: any;
  let store: MockStore<SystemManagerState>;
  let state: SystemManagerState;
  const initialState = {
    visibleInvisibleSystems: [],
    returnCodeExport: SystemManagerExportReturnCodes.Success,
  };

  beforeEach(() => {
    backendService = { onShowWindow: jest.fn(), changeDialogHeight: jest.fn() };
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SystemManagerFacade,
        { provide: BackendService, useValue: backendService },
        provideMockStore({ initialState }),
      ],
    });

    store = TestBed.inject(MockStore);
    facade = new SystemManagerFacade(backendService, store);
    state = {
      visibleInvisibleSystems: [],
      returnCodeExport: SystemManagerExportReturnCodes.Success,
    };
    store.setState(state);
  });

  it('should call backendService.onShowWindow when showWindow is called', () => {
    facade.showWindow();
    expect(backendService.onShowWindow).toHaveBeenCalled();
  });

  it('should call backendService.changeDialogHeight when window is resizing', () => {
    const height = 20;
    facade.onWindowResize(height);
    expect(backendService.changeDialogHeight).toHaveBeenCalled();
  });

  it('should dispatch GetVisibleInvisibleSystems action and select visibleInvisibleSystems from store when getVisibleInvisibleSystems is called', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    facade.getVisibleInvisibleSystems();
    expect(dispatchSpy).toHaveBeenCalledWith(GetVisibleInvisibleSystems());
    expect(selectSpy).toHaveBeenCalledWith(selectVisibleInvisibleSystems);
  });

  it('should dispatch onExportClick action and select return code for export', () => {
    const selectedSystems = ['test', 'test-1', 'test-2'];
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    facade.onExportClick(selectedSystems);
    expect(dispatchSpy).toHaveBeenCalledWith(GetReturnCodeAfterExport({ selectedSystems }));
    expect(selectSpy).toHaveBeenCalledWith(selectExportReturnCodes);
  });
});
