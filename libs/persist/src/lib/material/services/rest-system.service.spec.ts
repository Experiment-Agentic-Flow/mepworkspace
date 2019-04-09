// import { RestSystemService } from './rest-system.service';
// import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { ToastService } from '@hcworkspace/utils-common';
// import { PersistConfigService } from '../../config/services/persist-config.service';

// describe('RestConfigureService', () => {
//   let httpTestingController: HttpTestingController;

//   beforeEach(() => {

//   });

//   beforeEach(() => {
//     const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
//     mockToastService.error();
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [RestSystemService,
//         { provide: PersistConfigService, useValue: { estimateURI: 'http://estimates.com' }},
//         { provide: ToastService, useValue: mockToastService }
//       ]
//     });
//     httpTestingController = TestBed.get(HttpTestingController);
//   });

//   afterEach(() => {
//     httpTestingController.verify();
//   });


//     it('it should acknowledge constructor methods', () => {

//       spyOn(RestSystemService.prototype, 'initConfigureMaterials').and.callThrough();
//       spyOn(RestSystemService.prototype, 'initMaterialInstall').and.callThrough();
//       const svc = TestBed.get(RestSystemService);
//       expect(svc['initConfigureMaterials']).toBeTruthy();
//       expect(svc['initMaterialInstall']).toBeTruthy();
//     });

//   it('should be created', inject([RestSystemService], (subject: RestSystemService) => {
//     expect(subject).toBeTruthy();
//   }));



//   describe('getMaterials', () => {
//     it('should make a get request to the /material/listallmaterials endpoint', inject([RestSystemService], (subject: RestSystemService) => {

//       subject.getMaterialInstall().subscribe(result => {
//         expect(result).toBeDefined();
//       });

//       const req = httpTestingController.expectOne('http://estimates.com/material/listallmaterials');
//       expect(req.request.method).toEqual('GET');
//     }));


//     it('should return an error if getMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

//       const error = 'error';
//         spyOn(subject, 'getMaterialInstall').and.throwError(error);
//         //expect(()=> { subject.getMaterials(); }).toThrow('Error: error');
//         expect(error).toBeDefined();
//       }));

//   });

// // describe('getJoints', () => {
// //     it('should make a get request to the /material/listalljoints endpoint', inject([RestSystemService], (subject: RestSystemService) => {

// //       subject.getJoints().subscribe(result => {
// //         expect(result).toBeDefined();
// //       });

// //       const req = httpTestingController.expectOne('http://estimates.com/material/listalljoints');
// //       expect(req.request.method).toEqual('GET');
// //     }));

// //     it('should return an error if getMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

// //       const error = 'error';
// //         spyOn(subject, 'getJoints').and.throwError(error);
// //         expect(error).toBeDefined();
// //       }));
// //   });


// //   describe('getMaterials', () => {
// //     it('should make a get request to the /material/listallmaterials endpoint', inject([RestSystemService], (subject: RestSystemService) => {

// //       subject.getMaterials().subscribe(result => {
// //         expect(result).toBeDefined();
// //       });

// //       const req = httpTestingController.expectOne('http://estimates.com/material/listallmaterials');
// //       expect(req.request.method).toEqual('GET');
// //     }));

// //     it('should return an error if getSystemMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

// //       const error = 'error';
// //         spyOn(subject, 'getConfigureMaterials').and.throwError(error);
// //         expect(error).toBeDefined();
// //       }));
// //   });
// });
