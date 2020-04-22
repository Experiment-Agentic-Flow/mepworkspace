// import { SettingsServiceLoaded } from './settings-service.actions';
// import { SettingsServiceState, Entity, initialState, settingsServiceReducer } from './settings-service.reducer';

// describe('SettingsService Reducer', () => {
//   const getSettingsServiceId = it => it['id'];
//   let createSettingsService;

//   beforeEach(() => {
//     createSettingsService = (id: string, name = ''): Entity => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('valid SettingsService actions ', () => {
//     it('should return set the list of known SettingsService', () => {
//       const settingsServices = [createSettingsService('PRODUCT-AAA'), createSettingsService('PRODUCT-zzz')];
//       const action = new SettingsServiceLoaded(settingsServices);
//       const result: SettingsServiceState = settingsServiceReducer(initialState, action);
//       const selId: string = getSettingsServiceId(result.list[1]);

//       expect(result.loaded).toBe(true);
//       expect(result.list.length).toBe(2);
//       expect(selId).toBe('PRODUCT-zzz');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the previous state', () => {
//       const action = {} as any;
//       const result = settingsServiceReducer(initialState, action);

//       expect(result).toBe(initialState);
//     });
//   });
// });
