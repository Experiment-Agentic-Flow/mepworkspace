// import { Entity, SettingsServiceState } from './settings-service.reducer';
// import { settingsServiceQuery } from './settings-service.selectors';

// describe('SettingsService Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getSettingsServiceId = it => it['id'];

//   let storeState;

//   beforeEach(() => {
//     const createSettingsService = (id: string, name = ''): Entity => ({
//       id,
//       name: name || `name-${id}`
//     });
//     storeState = {
//       settingsService: {
//         list: [
//           createSettingsService('PRODUCT-AAA'),
//           createSettingsService('PRODUCT-BBB'),
//           createSettingsService('PRODUCT-CCC')
//         ],
//         selectedId: 'PRODUCT-BBB',
//         error: ERROR_MSG,
//         loaded: true
//       }
//     };
//   });

//   describe('SettingsService Selectors', () => {
//     it('getAllSettingsService() should return the list of SettingsService', () => {
//       const results = settingsServiceQuery.getAllSettingsService(storeState);
//       const selId = getSettingsServiceId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelectedSettingsService() should return the selected Entity', () => {
//       const result = settingsServiceQuery.getSelectedSettingsService(storeState);
//       const selId = getSettingsServiceId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getLoaded() should return the current 'loaded' status", () => {
//       const result = settingsServiceQuery.getLoaded(storeState);

//       expect(result).toBe(true);
//     });

//     it("getError() should return the current 'error' storeState", () => {
//       const result = settingsServiceQuery.getError(storeState);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
