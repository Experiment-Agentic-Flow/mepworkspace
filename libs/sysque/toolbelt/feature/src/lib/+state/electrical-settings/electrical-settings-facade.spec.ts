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

describe('ElectricalSettingsFacade', () => {
  const backendService = <BackendService>{};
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
    
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ElectricalSettingsFacade,
        {
          provide: BackendService,
          useValue: backendService,
        },
        provideMockStore({ initialState })],
    });
    store = TestBed.inject(MockStore);

    facade = new ElectricalSettingsFacade(store, backendService);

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
});