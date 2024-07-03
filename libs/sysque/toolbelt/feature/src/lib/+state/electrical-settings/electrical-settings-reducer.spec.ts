/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ElectricalSettingsInformation } from '../../models/electrical-settings-information';
import { ElectricalSettingsObject, ElectricalSettingsShortcuts } from '../../models/electrical-settings-shortcuts';
import {
  ApplyPreferencesSuccess,
  GetElectricalShortcutsModifiersInformationSuccess,
  GetElectricalSystemsInformationSuccess,
  GetInvalidShortcutsSuccess,
} from './electrical-settings-actions';
import {
  ElectricalSettingsReducer,
  ElectricalSettingsState,
  initialElectricalSettingsState,
} from './electrical-settings-reducer';

describe('ElectricalSettingsReducer', () => {
  let state: ElectricalSettingsState;

  beforeEach(() => {
    state = initialElectricalSettingsState;
  });

  it('should handle GetElectricalSystemsInformationSuccess', () => {
    const electricalInformation = new ElectricalSettingsInformation();
    electricalInformation.editDeleteAddFitting = true;
    const action = GetElectricalSystemsInformationSuccess({ electricalInformation: { result: electricalInformation } });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.electricalInformation).toEqual(electricalInformation);
  });

  it('should handle GetElectricalShortcutsModifiersInformationSuccess', () => {
    const shortcuts: ElectricalSettingsObject = { result: new ElectricalSettingsShortcuts() };
    shortcuts.result.shortcutsKeyOne = ['a'];
    shortcuts.result.shortcutsKeyTwo = ['b'];
    const action = GetElectricalShortcutsModifiersInformationSuccess({ shortcuts: shortcuts });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.shortcuts).toEqual(shortcuts.result);
  });

  it('should handle GetInvalidShortcutsSuccess', () => {
    const invalidShortcuts = { result: [] };
    const action = GetInvalidShortcutsSuccess({ invalidShortcuts: invalidShortcuts });
    const result = ElectricalSettingsReducer(state, action);
    expect(result.invalidShortcuts).toEqual(invalidShortcuts);
  });

  it('should handle ApplyPreferencesSuccess', () => {
    const initialState = {
      electricalInformation: { result: new ElectricalSettingsInformation() },
      shortcuts: { result: new ElectricalSettingsShortcuts() },
      invalidShortcuts: { result: [] },
      applyPreferences: false,
    };

    const action = ApplyPreferencesSuccess(); // add any necessary arguments

    const newState = ElectricalSettingsReducer(initialState, action);

    expect(newState).toEqual(initialState);
  });
});
