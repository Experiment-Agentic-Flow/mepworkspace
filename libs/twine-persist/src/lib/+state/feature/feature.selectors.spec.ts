// import { Entity, FeatureState } from './feature.reducer';
// import { featureQuery } from './feature.selectors';

// describe('Feature Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getFeatureId = it => it['id'];

//   let storeState;

//   beforeEach(() => {
//     const createFeature = (id: string, name = ''): Entity => ({
//       id,
//       name: name || `name-${id}`
//     });
//     storeState = {
//       feature: {
//         list: [createFeature('PRODUCT-AAA'), createFeature('PRODUCT-BBB'), createFeature('PRODUCT-CCC')],
//         selectedId: 'PRODUCT-BBB',
//         error: ERROR_MSG,
//         loaded: true
//       }
//     };
//   });

//   describe('Feature Selectors', () => {
//     it('getAllFeature() should return the list of Feature', () => {
//       const results = featureQuery.getAllFeature(storeState);
//       const selId = getFeatureId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getLoaded() should return the current 'loaded' status", () => {
//       const result = featureQuery.getLoaded(storeState);

//       expect(result).toBe(true);
//     });

//     it("getError() should return the current 'error' storeState", () => {
//       const result = featureQuery.getError(storeState);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
