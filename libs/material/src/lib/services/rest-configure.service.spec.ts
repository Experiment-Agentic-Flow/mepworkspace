import { EstimatesConfigService } from './../config/services/estimates-config.service';
import { TestBed, inject, getTestBed } from '@angular/core/testing';
import { RestConfigureService } from './rest-configure.service';
import { ToastService } from '@hcworkspace/toast';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ConfigureView } from '../models/configure.model';
import { EstimatesConfig } from '../config/models/EstimatesConfig';
import { REQUIRED_VALIDATOR } from '@angular/forms/src/directives/validators';

class MockEstimatesConfig {
  public production: boolean;
  public estimateURI: string;

  constructor() {
    this.production = false;
    this.estimateURI = 'booya';
  }
}

fdescribe('RestConfigureService', () => {
  let injector;
  let service: RestConfigureService;
  let config: EstimatesConfig;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    const mockToastService = jasmine.createSpyObj('ToastService', ['error']);
    const mockConfigService = new MockEstimatesConfig();
    // mockToastService.error();

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        RestConfigureService,
        {provide: EstimatesConfigService, useValue: mockConfigService},
        {provide: ToastService, useValue: mockToastService}
      ]
    });

    injector = getTestBed();
    service = injector.get(RestConfigureService);
    config = injector.get(EstimatesConfigService);
    httpMock = injector.get(HttpTestingController);
    
  });

  it('should be created', inject([RestConfigureService], (rservice: RestConfigureService) => {
    expect(rservice).toBeTruthy();
  }));

it ('should add a configure', () => {
  const configure: ConfigureView = {
    id: 'abc',
    systemName: 'oreos',
    systemColor: 'black',
    materialJointList: [],
    createdDate: null,
    modifiedDate: null,
    estimateid: '123'
  };
  expect(config.production).toBe(false);
  expect(config.estimateURI).toBe('booya');
  
  service.addConfigure(configure).subscribe( result => {
    expect(result).toBeDefined();
  })

  const req = httpMock.expectOne( config.estimateURI + '/configure'  );
  expect(req.request.method).toBe('POST');
});

});
