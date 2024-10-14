/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, firstValueFrom, of } from 'rxjs';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { ElectricalSettingsFacade } from './electrical-settings-facade';
import { ElectricalSettingsState } from './electrical-settings-reducer';
import {
  ElectricalSettingsInformation,
  ElectricalSettingsObjectInformation,
} from '../../models/electrical-settings-information';
import { ElectricalSettingsObject, ElectricalSettingsShortcuts } from '../../models/electrical-settings-shortcuts';
import {
  selectElectricalInformation,
  selectElectricalShortcuts,
  selectInvalidShortcuts,
} from './electrical-settings-selector';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { Item } from '../../../../../data-access/src/lib/domain/item';
import { GlobalConstants } from '../../constants/global-constants';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { ElectricalSettingsStatusResult } from '../../models/electrical-settings-return';
import { CallsService } from '@hcworkspace/sysque/toolbelt/utils';

describe('ElectricalSettingsFacade', () => {
  const backendService = <BackendService>(<unknown>{
    messageHandler: {
      sendRequestAsync: jest.fn(),
    },
  });
  let callsService = <CallsService>(<unknown>{
    messageHandler: {
      sendRequestAsync: jest.fn(),
    }
  });
  const localStorage = <LocalStorageService>{};
  let facade: ElectricalSettingsFacade;
  let store: MockStore<ElectricalSettingsState>;
  let state: ElectricalSettingsState;
  const initialState = {
    electricalInformation: new ElectricalSettingsObjectInformation(),
    shortcuts: new ElectricalSettingsObject(),
    invalidShortcuts: new ElectricalSettingsStatusResult(),
    applyPreferences: false,
  };

  beforeEach(() => {
    backendService.onCloseWindow = jest.fn(() => of(undefined));
    backendService.onApplyPreferencesClick = jest.fn();
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateStorage = jest.fn();

    callsService.onWindowResize = jest.fn(() => of(true));

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ElectricalSettingsFacade,
        { provide: BackendService, useValue: { messageHandler: { sendRequestAsync: jest.fn() } } },
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);

    facade = new ElectricalSettingsFacade(store, backendService, localStorage, callsService);

    state = {
      electricalInformation: {
        result: {
          editDeleteAddFitting: true,
          rotationAngle: '30',
          imageDescription: '',
          alternateDescription: '45',
          tooltips: false,
          worksharingNotification: false,
          connectSize: '',
          nominalSize: false,
          menuInfo: [],
        },
      },
      shortcuts: {
        result: {
          shortcutsKeyOne: ['a', 'b'],
          shortcutsKeyTwo: ['c', 'd'],
          shortcutsKeyThree: ['e', 'f'],
        },
      },
      invalidShortcuts: { result: [] },
      applyPreferences: true,
    };
    store.setState(state);
  });

  it('should close window', () => {
    const spy = jest.spyOn(backendService, 'onCloseWindow');
    facade.closeWindow();
    expect(spy).toHaveBeenCalled();
  });

  it('should select the electrical systems information', () => {
    const information = new ElectricalSettingsInformation();
    information.editDeleteAddFitting = true;
    information.rotationAngle = '30';
    information.imageDescription = '';
    information.alternateDescription = '45';
    information.tooltips = false;
    information.worksharingNotification = false;
    information.connectSize = '';
    information.nominalSize = false;
    information.menuInfo = [];
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectElectricalInformation.projector(state);
    facade.getElectricalSystemsInformation().subscribe((result) => {
      expect(result).toBe(information);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should get the electrical shortcuts modifiers information', () => {
    const shortcuts = new ElectricalSettingsShortcuts();
    shortcuts.shortcutsKeyOne = ['a', 'b'];
    shortcuts.shortcutsKeyTwo = ['c', 'd'];
    shortcuts.shortcutsKeyThree = ['e', 'f'];
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectElectricalShortcuts.projector(state);
    facade.getElectricalShortcutsModifiersInformation().subscribe((result) => {
      expect(result).toBe(shortcuts);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should get the invalid shortcuts found', () => {
    const electricalSettings = new ElectricalSettingsInformation();
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectInvalidShortcuts.projector(state);
    facade.getInvalidShortcuts(electricalSettings).subscribe((result) => {
      expect(result).toBe([]);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should set the preferences and return true if they applied, false otherwise', () => {
    const electricalSettings = new ElectricalSettingsInformation();
    const spy = jest.spyOn(backendService, 'onApplyPreferencesClick');
    facade.applyPreferences(electricalSettings);
    expect(spy).toHaveBeenCalled();
  });

  it('should send request in backend service when getFittings is called', async () => {
    const result: Item = {
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      defaultFor: '',
      displayPosition: '',
      position: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      specId: '',
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offsetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: '',
      height: '',
      isToolTipOn: false
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest
      .spyOn(backendService.messageHandler, 'sendRequestAsync')
      .mockReturnValue(Promise.resolve(mockResult));

      const expectedResultPromise = firstValueFrom(facade.getFittings(systemName, categoryName)); 

      const actualResult = await expectedResultPromise; 
    
      expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName, false]);
      expect(actualResult).toEqual(mockResult);
  });

  it('should update local storage', () => {
    const key = 'test';
    const value = 'test-1';
    const spy = jest.spyOn(localStorage, 'updateStorage');

    facade.updateLocalStorage(key, value);

    expect(spy).toHaveBeenCalled();
  });

  it('should call changeDialogHeight when window is resizing', () => {
    // Arrange
    const height = 20;

    // Act
    facade.onWindowResize(height);

    // Assert
    expect(callsService.onWindowResize).toHaveBeenCalled();
  });
});
