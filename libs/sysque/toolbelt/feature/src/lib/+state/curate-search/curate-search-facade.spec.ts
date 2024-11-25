/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CurateSearchFacade } from './curate-search-facade';
import { TestBed } from '@angular/core/testing';
import { CurateSearchVm } from '../../models/curate-search-vm';
import {
  getCurateSearchOptionsAction,
  searchForCurateSearchAction,
  showAddFittingResultPanelAction
} from './curate-search-actions';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { selectCreateSearchOptions } from './curate-search-selector';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { GlobalConstants } from '../../constants/global-constants';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

describe('CurateSearchFacade', () => {
  let store: MockStore;
  let facade: CurateSearchFacade;
  let addFittingTabFacade = { notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') } };
  let backendService: any;
  let localStorageService: LocalStorageService;

  beforeEach(() => {
    backendService = {
      messageHandler: {
        sendRequestAsync: jest.fn(),
      },
    };

    TestBed.configureTestingModule({
      providers: [
        CurateSearchFacade,
        provideMockStore(),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
        { provide: BackendService, useValue: backendService },
        { provide: LocalStorageService, useValue: { getStorage: jest.fn() } }
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(CurateSearchFacade);
    localStorageService = TestBed.inject(LocalStorageService);
  });

  describe('notifySearchFor', () => {
    it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction', () => {
      const curateSearchVm: CurateSearchVm = new CurateSearchVm();

      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.notifySearchFor(curateSearchVm, 'Imperial');

      expect(dispatchSpy).toHaveBeenCalledWith(
        searchForCurateSearchAction({ query: curateSearchVm, unitType: 'Imperial' })
      );
      expect(dispatchSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: true }));
    });

    it('should dispatch getCurateSearchOptionsAction and select selectCreateSearchOptions', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const selectSpy = jest.spyOn(store, 'select');
      facade.getCreateSearchOptions();
      expect(dispatchSpy).toHaveBeenCalledWith(getCurateSearchOptionsAction());
      expect(selectSpy).toHaveBeenCalledWith(selectCreateSearchOptions);
    });

    it('should call next on notifySelectorChange with "treeView"', () => {
      const nextSpy = jest.spyOn(addFittingTabFacade.notifySelectorChange, 'next');
      facade.updateSelectorForResult();
      expect(nextSpy).toHaveBeenCalledWith('treeView');
    });

    it('should call sendRequestAsync with GlobalConstants.IsLicPerpetualAndOutOfSubs', async () => {
      // Arrange
      const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(true));

      // Act
      const result = await facade.isLicPerpetualAndOutOfSubs();

      // Assert
      expect(spy).toHaveBeenCalledWith(GlobalConstants.IsLicPerpetualAndOutOfSubs);
      expect(result).toBeTruthy();
    });

    it('should call sendRequestAsync with GlobalConstants.ShowRequestNewContent', () => {
      // Arrange
      const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync');

      // Act
      facade.showRequestNewContent();

      // Assert
      expect(spy).toHaveBeenCalledWith(GlobalConstants.ShowRequestNewContent);
    });

    it('should call getStorage with the provided key', () => {
      // Arrange
      const key = 'key';
      const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue('value');

      // Act
      const result = facade.getLocalStorage('key');

      // Assert
      expect(spy).toHaveBeenCalledWith(key);
      expect(result).toEqual('value');
    })
  });
});
