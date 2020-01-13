// import { FeatureLoaded } from './feature.actions';
// import { FeatureState, Entity, featureInitialState, reducer } from './feature.reducer';

// describe('Feature Reducer', () => {
//   const getFeatureId = it => it['id'];
//   let createFeature;

//   beforeEach(() => {
//     createFeature = (id: string, name = ''): Entity => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('valid Feature actions ', () => {
//     it('should return set the list of known Feature', () => {
//       const features = [createFeature('PRODUCT-AAA'), createFeature('PRODUCT-zzz')];
//       const action = new FeatureLoaded(features);
//       const result: FeatureState = reducer(featureInitialState, action);
//       const selId: string = getFeatureId(result.list[1]);

//       expect(result.flagsLoaded).toBe(true);
//       expect(result.list.length).toBe(2);
//       expect(selId).toBe('PRODUCT-zzz');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the previous state', () => {
//       const action = {} as any;
//       const result = reducer(featureInitialState, action);

//       expect(result).toBe(featureInitialState);
//     });
//   });
// });
