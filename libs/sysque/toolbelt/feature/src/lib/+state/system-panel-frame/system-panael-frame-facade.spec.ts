

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SystemPanelFrameFacade } from './system-panel-frame-facade';
import { getFittingsListAction, getCategoryListAction, sendPopupRoutingAction } from '../toolbelt.actions';
import { of } from 'rxjs';
import { selectCategories, selectFittings } from '../tool-belt.selector';
import { LocalStorageService } from '../../../../../../../sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SystemStateManager } from "../../../../../utils/src/lib/system-state-manager.service";

describe('SystemPanelFrameFacade', () => {
  let store: MockStore;
  let facade: SystemPanelFrameFacade;
  let localStorageService: LocalStorageService;
  let stateManager: SystemStateManager

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SystemPanelFrameFacade,
        provideMockStore(),
        { provide: LocalStorageService, useValue: { updateStorage: jest.fn() } },
        { provide: SystemStateManager, useValue: { updateState: jest.fn() } },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SystemPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    stateManager = TestBed.inject(SystemStateManager);
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getCategoryListAction when notifyGetCategoryListAction is called', () => {
    const systemName = 'testSystem';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetCategoryListAction(systemName);

    expect(dispatchSpy).toHaveBeenCalledWith(getCategoryListAction({ systemName }));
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