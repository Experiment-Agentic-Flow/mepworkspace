import { RestSystemService } from './rest-system.service';
import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ToastService } from '@hcworkspace/toast';
import { PersistConfigService } from '../../config/services/persist-config.service';

xdescribe('RestConfigureService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {

  });

  beforeEach(() => {
    const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
    mockToastService.error();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RestSystemService,
        { provide: PersistConfigService, useValue: { estimateURI: 'http://estimates.com' }},
        { provide: ToastService, useValue: mockToastService }
      ]
    });
    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });


    it('it should acknowledge constructor methods', () => {

      // spyOn(RestSystemService.prototype, 'initMaterials').and.callThrough();
      // spyOn(RestSystemService.prototype, 'initJoints').and.callThrough();
      // spyOn(RestSystemService.prototype, 'initSystemMaterials').and.callThrough();
      const svc = TestBed.get(RestSystemService);
      expect(svc['initMaterials']).toBeTruthy();
      expect(svc['initJoints']).toBeTruthy();
      expect(svc['initSystemMaterials']).toBeTruthy();
    });

  it('should be created', inject([RestSystemService], (subject: RestSystemService) => {
    expect(subject).toBeTruthy();
  }));



  // describe('getMaterials', () => {
  //   it('should make a get request to the /material/listallmaterials endpoint', inject([RestSystemService], (subject: RestSystemService) => {

  //     subject.getMaterials().subscribe(result => {
  //       expect(result).toBeDefined();
  //     });

  //     const req = httpTestingController.expectOne('http://estimates.com/material/listallmaterials');
  //     expect(req.request.method).toEqual('GET');
  //   }));


  //   it('should return an error if getMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

  //     const error = 'error';
  //       spyOn(subject, 'getMaterials').and.throwError(error);
  //       //expect(()=> { subject.getMaterials(); }).toThrow('Error: error');
  //       expect(error).toBeDefined();
  //     }));

  // });

// describe('getJoints', () => {
//     it('should make a get request to the /material/listalljoints endpoint', inject([RestSystemService], (subject: RestSystemService) => {

//       subject.getJoints().subscribe(result => {
//         expect(result).toBeDefined();
//       });

//       const req = httpTestingController.expectOne('http://estimates.com/material/listalljoints');
//       expect(req.request.method).toEqual('GET');
//     }));

//     it('should return an error if getMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

//       const error = 'error';
//         spyOn(subject, 'getJoints').and.throwError(error);
//         expect(error).toBeDefined();
//       }));
//   });


  // describe('getMaterials', () => {
  //   it('should make a get request to the /material/listallmaterials endpoint', inject([RestSystemService], (subject: RestSystemService) => {

  //     subject.getMaterials().subscribe(result => {
  //       expect(result).toBeDefined();
  //     });

  //     const req = httpTestingController.expectOne('http://estimates.com/material/listallmaterials');
  //     expect(req.request.method).toEqual('GET');
  //   }));

  //   it('should return an error if getSystemMaterials fails', inject([RestSystemService], (subject: RestSystemService) => {

  //     const error = 'error';
  //       spyOn(subject, 'getConfigureMaterials').and.throwError(error);
  //       expect(error).toBeDefined();
  //     }));
  // });
});
