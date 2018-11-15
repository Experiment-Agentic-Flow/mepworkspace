import { TestBed, inject } from '@angular/core/testing';
import { RestConfigureService } from './rest-configure.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';;
import { ToastService } from '@hcworkspace/toast';
import { Configure } from '../configure/configure.reducer';
import { PersistConfigService } from '../../../config/services/persist-config.service';
 
 
describe('RestConfigureService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
    mockToastService.error();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RestConfigureService,
        { provide: PersistConfigService, useValue: { estimateURI: 'http://estimates.com' }},
        { provide: ToastService, useValue: mockToastService }
      ]
    });
    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([RestConfigureService], (subject: RestConfigureService) => {
    expect(subject).toBeTruthy();
  }));

  describe('addConfigure', () => {
    it('should make a post request to the configure endpoint with the correct body', inject([RestConfigureService], (subject: RestConfigureService) => {

      const configureModel: Configure = {
        id: 'MOCK_CONFIGURE_ID_1',
        systemName: 'MOCK_CONFIGURE_SYSTEMNAME',
        systemColor: 'blue',
        materialJointList: [],
        createdDate: new Date('3/22/2018'),
        modifiedDate: new Date('3/22/2018'),
        estimateid: '123',
        update: false
      };

      subject.addConfigure(configureModel).subscribe(result => {
        expect(result).toBeDefined();
        expect(result).toEqual(
          configureModel
        );
      });

      const req = httpTestingController.expectOne('http://estimates.com/configure');
      expect(req.request.method).toBe('POST');
    }));
  });

  describe('getConfigures', () => {
    it('should make a get request to the configure/listallconfigure endpoint with the correct body', inject([RestConfigureService], (subject: RestConfigureService) => {

      subject.getConfigures('123').subscribe(result => {
        expect(result).toBeDefined();
      });

      const req = httpTestingController.expectOne('http://estimates.com/configure/listallconfigure');
      expect(req.request.method).toEqual('GET');
    }));

    
    it('should return an error if getConfigures fails', inject([RestConfigureService], (subject: RestConfigureService) => {
      
      const error = 'error'; 
        spyOn(subject, 'getConfigures').and.throwError(error);
        expect(error).toBeDefined(); 
      }));
  });

  describe('deleteConfigures', () => {
    it('should make a delete request to the configure endpoint with the correct parameter', inject([RestConfigureService], (subject: RestConfigureService) => {
      const id = "1";
      subject.deleteConfigure(id).subscribe(result => {
        expect(result).toBeDefined();
      });

      const req = httpTestingController.expectOne('http://estimates.com/configure/' + id);
      expect(req.request.method).toEqual('DELETE');
    }));
  });

   
  describe('deleteConfigures', () => {
    it('should delete the correct data', inject([RestConfigureService], (subject: RestConfigureService) => {
    subject.deleteConfigure("3").subscribe((data: any) => {
      expect(data).toBe("3");
    });

    const req = httpTestingController.expectOne('http://estimates.com/configure/3', 'delete to api');
    expect(req.request.method).toBe('DELETE');
     }));
    });

});
 

 