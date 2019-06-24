// import { CosttypesettingsLoaded } from './costtypesettings.actions';
// import { CosttypesettingsState, CosttypeSettings, initialCosttypeSettingsState, costtypesettingsReducer } from './costtypesettings.reducer';

// describe('Costtypesettings Reducer', () => {
//   const getCosttypesettingsId = it => it['id'];
//   let createCosttypesettings;

//   beforeEach(() => {
//     createCosttypesettings = (id: string, name = ''): CosttypeSettings => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('valid Costtypesettings actions ', () => {
//     it('should return set the list of known Costtypesettings', () => {
//       const costtypesettingss = [createCosttypesettings('PRODUCT-AAA'), createCosttypesettings('PRODUCT-zzz')];
//       const action = new CosttypesettingsLoaded(costtypesettingss);
//       const result: CosttypesettingsState = costtypesettingsReducer(initialCosttypeSettingsState, action);
//       const selId: string = getCosttypesettingsId(result.list[1]);

//       expect(result.loaded).toBe(true);
//       expect(result.list.length).toBe(2);
//       expect(selId).toBe('PRODUCT-zzz');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the initial state', () => {
//       const action = {} as any;
//       const result = costtypesettingsReducer(initialCosttypeSettingsState, action);

//       expect(result).toBe(initialCosttypeSettingsState);
//     });
//   });
// });
