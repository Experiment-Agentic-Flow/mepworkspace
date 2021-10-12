// import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
// import * as ApplicationSettingsActions from './application-settings.actions';
// import { State, initialState, reducer } from './application-settings.reducer';

// describe('ApplicationSettings Reducer', () => {
//   // const createApplicationSettingsEntity = (id: string, name = '') =>
//   //   ({
//   //     id,
//   //     name: name || `name-${id}`,
//   //   } as ApplicationSettings);

//   // beforeEach(() => {});

//   // describe('valid ApplicationSettings actions', () => {
//   //   it('loadApplicationSettingsSuccess should return set the list of known ApplicationSettings', () => {
//   //     const applicationSettings = [
//   //       createApplicationSettingsEntity('PRODUCT-AAA'),
//   //       createApplicationSettingsEntity('PRODUCT-zzz'),
//   //     ];
//   //     const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings });

//   //     const result: State = reducer(initialState, action);

//   //     expect(result.loaded).toBe(true);
//   //     expect(result.ids.length).toBe(2);
//   //   });
//   // });

//   describe('unknown action', () => {
//     it('should return the previous state', () => {
//       const action = {} as any;

//       const result = reducer(initialState, action);

//       expect(result).toBe(initialState);
//     });
//   });
// });
