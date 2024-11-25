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

describe('CurateSearchFacade', () => {
  let store: MockStore;
  let facade: CurateSearchFacade;
  let addFittingTabFacade = { notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') } };
  let backendService: any;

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
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(CurateSearchFacade);
  });

  describe('notifySearchFor', () => {
    it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction', () => {
      const curateSearchVm: CurateSearchVm = new CurateSearchVm();
      const count = 10;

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

    it('should call sendRequestAsync with GlobalConstants.GetReleaseVersion', async () => {
      // Arrange
      const spy = jest.spyOn(backendService.messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('1.0.0'));

      // Act
      const result = await facade.getReleaseVersion();

      // Assert
      expect(spy).toHaveBeenCalledWith(GlobalConstants.GetReleaseVersion);
      expect(result).toBe('1.0.0');
    });
  });
});
