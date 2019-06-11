// import { TestBed, inject } from '@angular/core/testing';

// import { MepLicenseGuard } from './mep-license.guard';
// import { CustomerFacade, LicenseFacade, RestLicenseService, Customer, Entitlement } from '@hcworkspace/persist';
// import { EntitlementFacade } from '@hcworkspace/license';
// import { hot } from 'jasmine-marbles';



// describe('MepLicenseGuard', () => {
//   let gguard: MepLicenseGuard;

//   const customer : Customer = {
//     id: 'abc',
//     name: 'test',
//     users: []
//   };

//   const ent:  Entitlement = {
//     id: 'a',
//     name: 'b',
//     sku: 'abc',
//     expiresDate: '',
//     startDate: ''
//   };

//   const customerFacade: CustomerFacade = <any> {
//     selectCustomer( ){},
//     get selectedCustomer$() {return; } ,
//   }

//   const entitlementFacade: EntitlementFacade = <any> {
//     loadAll(id: string) {},
//     get loaded$() { return;},
//     get allEntitlement$() {return;},
//     selectEntitlement() {}
//   }

//   const licenseFacade: LicenseFacade = <any> {
//     get license$() { return;},
//     selectLicense() {},
//     loadSingle(id: string, sku: string) {}
//   }

//   const restLicenseService: RestLicenseService = <any> {
//     honeycombsku: 'abc'
//   }


//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       providers: [MepLicenseGuard,
//         { provide: CustomerFacade, useFactory: () => customerFacade },
//         { provide: EntitlementFacade, useFactory: () => entitlementFacade },
//         { provide: LicenseFacade, useFactory: () => licenseFacade },
//         { provide: RestLicenseService, useFactory: () => restLicenseService },
//       ]
//     });
//     gguard = TestBed.get(MepLicenseGuard);
//   });

//   it('should ...', inject([MepLicenseGuard], (guard: MepLicenseGuard) => {
//     expect(guard).toBeTruthy();
//   }));

//   it('should wait For License', async () => {
//     const licenseF = TestBed.get(LicenseFacade);
//     spyOnProperty(licenseF, 'license$').and.returnValue(hot('e', {e: 1}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.waitForLicense()).toBeObservable(expected$);
//   });


//   it('should select License', async () => {
//     const licenseF = TestBed.get(LicenseFacade);
//     spyOnProperty(licenseF, 'license$').and.returnValue(hot('e', {e: 1}));
//     const customerService = TestBed.get(CustomerFacade);
//     spyOnProperty(customerService, 'selectedCustomer$').and.returnValue(hot('a', {a: customer}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.waitForLicense()).toBeObservable(expected$);
//   });


//   it('should waitForLicenseSelection', async () => {
//     const customerService = TestBed.get(CustomerFacade);
//     spyOnProperty(customerService, 'selectedCustomer$').and.returnValue(hot('a', {a: customer}));

//     const licenseF = TestBed.get(LicenseFacade);
//     spyOnProperty(licenseF, 'license$').and.returnValue(hot('e', {e: 1}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.waitForLicenseSelection(ent)).toBeObservable(expected$);
//   });

//   xit('should wait for entitlement selection', async () => {
//     const enService = TestBed.get(EntitlementFacade);
//     spyOnProperty(enService, 'loaded$').and.returnValue(hot('a', {a: true}));
//     spyOnProperty(enService, 'allEntitlement$').and.returnValue(hot('a', {a: [ent] }))

//     const expected$ = hot('-x', { x: true });
//     expect(gguard.waitForEntitlementSelection()).toBeObservable(expected$);


//   });

//   it('should entitlements Loaded', async () => {
//     const enService = TestBed.get(EntitlementFacade);
//     spyOnProperty(enService, 'loaded$').and.returnValue(hot('a', {a: true}));
//     spyOn(gguard, 'waitForEntitlementSelection').and.returnValue(hot('a', {a:true}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.entitlementsLoaded()).toBeObservable(expected$);
//   });


//   it('should wait ForEntitlements To Load', async () => {
//     const customerService = TestBed.get(CustomerFacade);
//     spyOnProperty(customerService, 'selectedCustomer$').and.returnValue(hot('a', {a: customer}));

//     spyOn(gguard, 'entitlementsLoaded').and.returnValue(hot('a', {a:true}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.waitForEntitlementsToLoad()).toBeObservable(expected$);
//   });

//   it('should canActivate', async () => {
//     const customerService = TestBed.get(CustomerFacade);
//     spyOnProperty(customerService, 'selectedCustomer$').and.returnValue(hot('a', {a: customer}));

//     spyOn(gguard, 'waitForEntitlementsToLoad').and.returnValue(hot('a', {a:true}));

//     const expected$ = hot('d', { d: true });
//     expect(gguard.canActivate()).toBeObservable(expected$);
//   });


// });
