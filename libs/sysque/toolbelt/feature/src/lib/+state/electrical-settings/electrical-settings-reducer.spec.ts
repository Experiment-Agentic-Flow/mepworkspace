/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ElectricalSettingsInformation } from "../../models/electrical-settings-information";
import { ElectricalSettingsShortcuts } from "../../models/electrical-settings-shortcuts";
import { ApplyPreferencesSuccess, GetElectricalShortcutsModifiersInformationSuccess, GetElectricalSystemsInformationSuccess, GetInvalidShortcutsSuccess } from "./electrical-settings-actions";
import { ElectricalSettingsReducer, ElectricalSettingsState, initialElectricalSettingsState } from "./electrical-settings-reducer";

describe('ElectricalSettingsReducer', () => {
  let state: ElectricalSettingsState;

  beforeEach(() => {
    state = initialElectricalSettingsState;
  });

  it('should handle GetElectricalSystemsInformationSuccess', () => {
    const electricalInformation = new ElectricalSettingsInformation;
    electricalInformation.editDeleteAddFitting = true;
    const action = GetElectricalSystemsInformationSuccess({ electricalInformation: electricalInformation });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.electricalInformation).toEqual(electricalInformation);
  });

  it('should handle GetElectricalShortcutsModifiersInformationSuccess', () => {
    const shortcuts = new ElectricalSettingsShortcuts;
    shortcuts.shortcutsKeyOne = ['a'];
    shortcuts.shortcutsKeyTwo = ['b'];
    const action = GetElectricalShortcutsModifiersInformationSuccess({ shortcuts: shortcuts });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.shortcuts).toEqual(shortcuts);
  });

  it('should handle GetInvalidShortcutsSuccess', () => {
    const invalidShortcuts = [];
    const action = GetInvalidShortcutsSuccess({ invalidShortcuts: invalidShortcuts });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.invalidShortcuts).toEqual(invalidShortcuts);
  });

  it('should handle ApplyPreferencesSuccess', () => {
    const initialState = {
      electricalInformation: new ElectricalSettingsInformation,
      shortcuts: new ElectricalSettingsShortcuts,
      invalidShortcuts: [],
      applyPreferences: false
    };

    const action = ApplyPreferencesSuccess(); // add any necessary arguments

    const newState = ElectricalSettingsReducer(initialState, action);

    expect(newState).toEqual(initialState);
  });
});