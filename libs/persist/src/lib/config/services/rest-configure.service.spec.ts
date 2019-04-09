// import { TestBed, inject } from '@angular/core/testing';
// import { RestConfigureService } from './rest-configure.service';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';;
// import { ToastService } from '@hcworkspace/utils-common';
// import { PersistConfigService } from './persist-config.service';
// import { ConfigureMaterialView } from '../../+state/configurematerial/configurematerial.reducer';



// xdescribe('RestConfigureService', () => {
//   let httpTestingController: HttpTestingController;

//   beforeEach(() => {
//     const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
//     mockToastService.error();
//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule],
//       providers: [
//         RestConfigureService,
//         { provide: PersistConfigService, useValue: { estimateURI: 'http://estimates.com' }},
//         { provide: ToastService, useValue: mockToastService }
//       ]
//     });
//     httpTestingController = TestBed.get(HttpTestingController);
//   });

//   afterEach(() => {
//     httpTestingController.verify();
//   });

//   it('should be created', inject([RestConfigureService], (subject: RestConfigureService) => {
//     expect(subject).toBeTruthy();
//   }));

//   xdescribe('addConfigure', () => {
//     it('should make a post request to the configure endpoint with the correct body', inject([RestConfigureService], (subject: RestConfigureService) => {

//       const configureModel: ConfigureMaterialView = {
//         id: 'MOCK_CONFIGURE_ID_1',
//         systemName: 'MOCK_CONFIGURE_SYSTEMNAME',
//         systemColor: 'blue',
//         materialJointList: [],
//         createdDate: new Date('3/22/2018'),
//         modifiedDate: new Date('3/22/2018'),
//         estimateid: '123',
//         context: 'SEED',
//         update: false
//       };

//       subject.addConfigureMaterial(configureModel).subscribe(result => {
//         expect(result).toBeDefined();
//         expect(result).toEqual(
//           configureModel
//         );
//       });

//       const req = httpTestingController.expectOne('http://estimates.com/configurematerial');
//       expect(req.request.method).toBe('POST');
//     }));
//   });

//   xdescribe('getConfigureMaterials', () => {
//     it('should make a get request to the configure/listallconfigureMaterials endpoint with the correct body', inject([RestConfigureService], (subject: RestConfigureService) => {

//       subject.getConfigureMaterialsForEstimate('123').subscribe(result => {
//         expect(result).toBeDefined();
//       });

//       const req = httpTestingController.expectOne('http://estimates.com/configure/listallconfigurematerials');
//       expect(req.request.method).toEqual('GET');
//     }));


//     it('should return an error if getConfigurematerials fails', inject([RestConfigureService], (subject: RestConfigureService) => {

//       const error = 'error';
//         spyOn(subject, 'getConfigureMaterialsForEstimate').and.throwError(error);
//         expect(error).toBeDefined();
//       }));
//   });

//   xdescribe('deleteConfigures', () => {
//     it('should make a delete request to the configure endpoint with the correct parameter', inject([RestConfigureService], (subject: RestConfigureService) => {
//       const id = "1";
//       subject.deleteConfigureMaterial(id).subscribe(result => {
//         expect(result).toBeDefined();
//       });

//       const req = httpTestingController.expectOne('http://estimates.com/configurematerial/' + id);
//       expect(req.request.method).toEqual('DELETE');
//     }));
//   });


//   xdescribe('deleteConfigures', () => {
//     it('should delete the correct data', inject([RestConfigureService], (subject: RestConfigureService) => {
//     subject.deleteConfigureMaterial("3").subscribe((data: any) => {
//       expect(data).toBe("3");
//     });

//     const req = httpTestingController.expectOne('http://estimates.com/configurematerial/3', 'delete to api');
//     expect(req.request.method).toBe('DELETE');
//      }));
//     });

// });


