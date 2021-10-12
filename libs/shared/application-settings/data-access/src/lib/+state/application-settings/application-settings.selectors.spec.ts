// import { ApplicationSettingsEntity } from './application-settings.models';
// import { State, applicationSettingsAdapter, initialState } from './application-settings.reducer';
// import * as ApplicationSettingsSelectors from './application-settings.selectors';

// describe('ApplicationSettings Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getApplicationSettingsId = (it) => it['id'];
//   const createApplicationSettingsEntity = (id: string, name = '') =>
//     ({
//       id,
//       name: name || `name-${id}`,
//     } as ApplicationSettingsEntity);

//   let state;

//   beforeEach(() => {
//     state = {
//       applicationSettings: applicationSettingsAdapter.setAll(
//         [
//           createApplicationSettingsEntity('PRODUCT-AAA'),
//           createApplicationSettingsEntity('PRODUCT-BBB'),
//           createApplicationSettingsEntity('PRODUCT-CCC'),
//         ],
//         {
//           ...initialState,
//           selectedId: 'PRODUCT-BBB',
//           error: ERROR_MSG,
//           loaded: true,
//         }
//       ),
//     };
//   });

//   describe('ApplicationSettings Selectors', () => {
//     it('getAllApplicationSettings() should return the list of ApplicationSettings', () => {
//       const results = ApplicationSettingsSelectors.getAllApplicationSettings(state);
//       const selId = getApplicationSettingsId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelected() should return the selected Entity', () => {
//       const result = ApplicationSettingsSelectors.getSelected(state);
//       const selId = getApplicationSettingsId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getApplicationSettingsLoaded() should return the current 'loaded' status", () => {
//       const result = ApplicationSettingsSelectors.getApplicationSettingsLoaded(state);

//       expect(result).toBe(true);
//     });

//     it("getApplicationSettingsError() should return the current 'error' state", () => {
//       const result = ApplicationSettingsSelectors.getApplicationSettingsError(state);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
