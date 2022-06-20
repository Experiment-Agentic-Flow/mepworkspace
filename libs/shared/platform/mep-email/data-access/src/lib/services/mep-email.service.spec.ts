import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SharedMepEmailService } from './mep-email.service';
import { MepEmailConfig } from '../config/mep-email.config';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';

const config: MepEmailConfig = <any>{
  mantaEmailServiceURI: 'email-service-uri',
};

describe('SharedMepEmailService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SharedMepEmailService, { provide: MepEmailConfig, useFactory: () => config }],
    })
  );

  it('should create', () => {
    const service: SharedMepEmailService = TestBed.inject(SharedMepEmailService);
    expect(service).toBeTruthy();
  });

  describe('sendEmail', () => {
    it('should call httpClient POST with correct URL', () => {
      const service: SharedMepEmailService = TestBed.inject(SharedMepEmailService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const emailModel: MepEmailModel = <any>{};

      const results = [];
      service.sendEmail(emailModel).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.mantaEmailServiceURI);
      testRequest.flush(emailModel);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.mantaEmailServiceURI);
    });

    it('should catch error when the httpClient POST throws an error', () => {
      const service: SharedMepEmailService = TestBed.inject(SharedMepEmailService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = config.mantaEmailServiceURI;

      let errors = [];
      service.sendEmail(<any>{}).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
    });
  });
});
