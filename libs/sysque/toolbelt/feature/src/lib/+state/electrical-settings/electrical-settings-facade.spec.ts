/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { of } from "rxjs";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { ElectricalSettingsFacade } from './electrical-settings-facade';
import { ElectricalSettingsState } from "./electrical-settings-reducer";
import { ElectricalSettingsInformation } from "../../models/electrical-settings-information";
import { ElectricalSettingsShortcuts } from "../../models/electrical-settings-shortcuts";
import { selectElectricalInformation, selectElectricalShortcuts, selectInvalidShortcuts } from "./electrical-settings-selector";
import { ImageDescriptionType } from "../../../../../../shared/ui/src/lib/enums/image-description-type";
import { Item } from "../../../../../data-access/src/lib/domain/item";
import { GlobalConstants } from "../../constants/global-constants";
import { LocalStorageService } from "libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service";

describe('ElectricalSettingsFacade', () => {
  const backendService = <BackendService><unknown>{
    messageHandler: {
      sendRequest: jest.fn()
    }
  };
  const localStorage = <LocalStorageService>{};
  let facade: ElectricalSettingsFacade;
  let store: MockStore<ElectricalSettingsState>;
  let state: ElectricalSettingsState;
  const initialState = {
    electricalInformation: new ElectricalSettingsInformation,
    shortcuts: new ElectricalSettingsShortcuts,
    invalidShortcuts: [],
    applyPreferences: false
  }

  beforeEach(() => {
    backendService.onCloseWindow = jest.fn(() => of(true));
    backendService.onShowWindow = jest.fn(() => of(true));
    backendService.onApplyPreferencesClick = jest.fn();
    localStorage.getStorage = jest.fn().mockReturnValue('test');
    localStorage.updateStorage = jest.fn();
    
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ElectricalSettingsFacade,
        { provide: BackendService, useValue: { messageHandler: { sendRequest: jest.fn()}}},
        provideMockStore({ initialState })],
    });
    store = TestBed.inject(MockStore);

    facade = new ElectricalSettingsFacade(store, backendService, localStorage);

    state = {
      electricalInformation: {
        editDeleteAddFitting: true,
        rotationAngle: '30',
        imageDescription: '',
        alternateDescription: '45',
        tooltips: false,
        worksharingNotification: false,
        connectSize: '',
        nominalSize: false,
        menuInfo: []
      },
      shortcuts: {
        shortcutsKeyOne: ['a', 'b'],
        shortcutsKeyTwo: ['c', 'd'],
        shortcutsKeyThree: ['e', 'f']
      },
      invalidShortcuts: [],
      applyPreferences: true
    };
    store.setState(state);
  });

  it('should close window', () => {
    const spy = jest.spyOn(backendService, "onCloseWindow");
    facade.closeWindow();
    expect(spy).toHaveBeenCalled();
  });

  it('should show window', () => {
    const spy = jest.spyOn(backendService, "onShowWindow");
    facade.showWindow();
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
    facade.getElectricalSystemsInformation().subscribe(result => {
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
    facade.getElectricalShortcutsModifiersInformation().subscribe(result => {
      expect(result).toBe(shortcuts);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should get the invalid shortcuts found', () => {
    const electricalSettings = new ElectricalSettingsInformation;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const selectSpy = jest.spyOn(store, 'select');
    selectInvalidShortcuts.projector(state);
    facade.getInvalidShortcuts(electricalSettings).subscribe(result => {
      expect(result).toBe([]);
    });
    expect(dispatchSpy).toHaveBeenCalled();
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should set the preferences and return true if they applied, false otherwise', () => {
    const electricalSettings = new ElectricalSettingsInformation;
    const spy = jest.spyOn(backendService, 'onApplyPreferencesClick');
    facade.applyPreferences(electricalSettings);
    expect(spy).toHaveBeenCalled();
  });

  it('should send request in backend service when getFittings is called', () => {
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      systemName: "",
      isFromEdit: false,
      isFromDuplicate: false,
      electricalType: "",
      isClearence: false,
      partType: "",
      isWall: false,
      connectorCount: 0,
      serviceTypeColor: "",
      lineWeight: "",
      linePattern: "",
      length: "",
      serviceTypes: [],
      supportDiscipline: "",
      parameters: undefined,
      pushParameters: "",
      csvName: "",
      centerRadius: "",
      height: "",
      material: "",
      panelCircuitChecked: false,
      totalBendRun: "",
      addedWireLength: "",
      IsEquipment: false
    };
    const mockResult: Item[] = [result];
    const systemName: string = 'system';
    const categoryName: string = 'category';
    const spy = jest.spyOn(backendService.messageHandler, 'sendRequest').mockReturnValue(mockResult);

    const expectedResult: Item[] = facade.getFittings(systemName, categoryName);

    expect(spy).toHaveBeenCalledWith(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, categoryName]);
    expect(expectedResult).toEqual(mockResult);
  });

  it('should get local storage', () => {
    const key = 'test'
    const spy = jest.spyOn(localStorage, 'getStorage');

    facade.getLocalStorage(key);

    expect(spy).toHaveBeenCalledWith(key);
  });

  it('should update local storage', () => {
    const key = 'test'
    const value = 'test-1'
    const spy = jest.spyOn(localStorage, 'updateStorage');

    facade.updateLocalStorage(key, value);

    expect(spy).toHaveBeenCalled();
  });
});