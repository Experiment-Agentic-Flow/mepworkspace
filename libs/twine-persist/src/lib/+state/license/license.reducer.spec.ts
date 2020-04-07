// import { LicenseSingleLoaded } from './license.actions';
// import { License } from '@hcworkspace/teklalicense';
// import {
//   LicenseState,
//   initialStateLicense,
//   licenseReducer
// } from './license.reducer';

// // TODO: fix License data
// describe('License Reducer', () => {
//   const getLicenseId = it => it['licenseId'];
//   let createLicense;

//   beforeEach(() => {
//     createLicense = (id: string, uid: string, email: string, cid: string, sku: string): License => ({
//       licenseId: id,
//       userId: uid,
//       email: email,
//       customerId: cid,
//       sku: sku
//     });
//   });

//   describe('valid License actions ', () => {
//     it('should return set the list of known License', () => {
//       const licenses = createLicense('PRODUCT-AAA', 'uid', 'email', 'cid', 'sku');
//       const action = new LicenseSingleLoaded(licenses);
//       const result: LicenseState = licenseReducer(initialStateLicense, action);
//       const selId: string = result.single.licenseId;

//       expect(result.loaded).toBe(true);
//       expect(result).toBeDefined();
//       expect(selId).toBe('PRODUCT-AAA');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the initial state', () => {
//       const action = {} as any;
//       const result = licenseReducer(initialStateLicense, action);

//       expect(result).toBe(initialStateLicense);
//     });
//   });
// });
