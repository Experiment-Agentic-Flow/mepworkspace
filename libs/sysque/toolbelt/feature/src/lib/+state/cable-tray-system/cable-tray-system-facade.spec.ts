/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CableTraySystemFacade } from './cable-tray-system-facade';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { GlobalConstants } from '../../constants/global-constants';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-item';

describe('CableTraySystemFacade', () => {
    let facade: CableTraySystemFacade;
    let localStorageService: LocalStorageService;
    let backendServiceMock = <BackendService><unknown>{
        applyPanelDataLogic: jest.fn().mockReturnValue(true),
        messageHandler: {
            sendRequestAsync: jest.fn(),
        },
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                CableTraySystemFacade,
                provideMockStore(),
                { provide: LocalStorageService, useValue: { getStorage: jest.fn() } },
                { provide: BackendService, useValue: backendServiceMock }
            ],
        });
        facade = new CableTraySystemFacade(TestBed.inject(LocalStorageService), TestBed.inject(BackendService));
        localStorageService = TestBed.inject(LocalStorageService);
    });

    it('should apply wire fill spec', () => {
        const panelData: SelectedPanelDataItem = {
            selectedProjectName: 'project',
            selectedPanelName: '',
            selectedCircuitLists: [],
            selectedSystemName: 'system',
            selectedCategory: 'testcategory',
            selectedWireFillSpec: 'wirefillspec'
          };

        jest.spyOn(backendServiceMock.messageHandler, 'sendRequestAsync');

        facade.applyPanelDataLogic(panelData,true);

        expect(backendServiceMock.messageHandler.sendRequestAsync).toHaveBeenCalledWith(
            GlobalConstants.ApplyPanelDataLogic,[panelData, true]
        );
    });

    it('should get local storage', () => {
        const key = 'testKey';
        const expectedValue = 'testValue';
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(expectedValue);

        const result = facade.getLocalStorage(key);

        expect(localStorageService.getStorage).toHaveBeenCalledWith(key);
        expect(result).toEqual(expectedValue);
    });

});
