import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ElectricalSettingsState } from './electrical-settings-reducer';
import { ElectricalSettingsInformation } from '../../models/electrical-settings-information';
import { ElectricalSettingsShortcuts } from '../../models/electrical-settings-shortcuts';
import {
  selectElectricalInformation,
  selectElectricalPreferences,
  selectElectricalShortcuts,
  selectInvalidShortcuts,
} from './electrical-settings-selector';

describe('Electrical Settings Selectors', () => {
  let store: MockStore<ElectricalSettingsState>;
  let state: ElectricalSettingsState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            electricalInformation: new ElectricalSettingsInformation(),
            shortcuts: new ElectricalSettingsShortcuts(),
            invalidShortcuts: [],
            applyPreferences: false,
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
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

  it('should select the electrical informations from state', () => {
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

    const result = selectElectricalInformation.projector(state);
    expect(result).toEqual(information);
  });

  it('should select the electrical shortcuts from state', () => {
    const shortcuts = new ElectricalSettingsShortcuts();
    shortcuts.shortcutsKeyOne = ['a', 'b'];
    shortcuts.shortcutsKeyTwo = ['c', 'd'];
    shortcuts.shortcutsKeyThree = ['e', 'f'];

    const result = selectElectricalShortcuts.projector(state);
    expect(result).toEqual(shortcuts);
  });

  it('should select the electrical invalid shortcuts from state', () => {
    const result = selectInvalidShortcuts.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the result from the apply preferences from state', () => {
    const result = selectElectricalPreferences.projector(state);
    expect(result).toBeTruthy();
  });
});
