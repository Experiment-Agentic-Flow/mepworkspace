

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { getFittingsListAction, getCategoryListAction, sendPopupRoutingAction } from '../toolbelt.actions';
import { of } from 'rxjs';
import { selectCategories, selectFittings } from '../tool-belt.selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { AddFittingPanelFrameFacade } from './add-fitting-panel-frame-facade';
import { SystemStateManager } from '../../../../../utils/src/lib/system-state-manager.service';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";

describe('AddFittingPanelFrameFacade', () => {
  let store: MockStore;
  let facade: AddFittingPanelFrameFacade;
  let localStorageService: LocalStorageService;
  let stateManager:SystemStateManager ;;
  let backendService: BackendService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AddFittingPanelFrameFacade,
        provideMockStore(),
        { provide: LocalStorageService, useValue: { updateStorage: jest.fn() }} ,
        {provide: SystemStateManager, useValue: {saveChanges : jest.fn()}},
        {provide: BackendService, useValue: { messageHandler: { sendRequest: jest.fn() }}}
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(AddFittingPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    stateManager = TestBed.inject(SystemStateManager);
    backendService = TestBed.inject(BackendService);
  });


  it('should send request to get category list when notifyGetCategoryListAction is called', (done) => {
    const systemName = 'testSystem';
    const categories: TabDescription[] = [];
    backendService.messageHandler.sendRequest = jest.fn().mockReturnValue(categories);
  
    facade.notifyGetCategoryListAction(systemName).subscribe((result) => {
      expect(backendService.messageHandler.sendRequest).toHaveBeenCalledWith('GetCategories', [systemName]);
      expect(result).toEqual(categories);
      done();
    });
  });
  

  it('should select categories when selectCategories is called', (done) => {
    const categories = [{ /* your TabDescription here */ }];
    store.select = jest.fn().mockReturnValue(of(categories));

    facade.selectCategories().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCategories);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';

    facade.updateLocalStorage(key, value);

    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(route, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
  });

  it('should select fittings when selectFitting is called', (done) => {
    const fittings = [{ /* your Item here */ }];
    store.select = jest.fn().mockReturnValue(of(fittings));

    facade.selectFitting().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectFittings);
      expect(result).toEqual(fittings);
      done();
    });
  });
});