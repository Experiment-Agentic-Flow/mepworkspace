import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { MepEmailConfig } from '../config/mep-email.config';
import { SharedMepEmailService } from './mep-email.service';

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

      const emailModel: MepEmailModel = {
        fromAddress: 'from address',
        fromName: 'from name',
        toAddress: 'to address',
        htmlBody: 'html body',
        subject: 'subject',
        toName: 'to name',
        attachments: [{ fileData: 'file data', fileName: 'file name' }],
      };

      const results = [];
      service.sendEmail(emailModel).subscribe((result) => {
        results.push(result);
      });

      const serviceUri = config.mantaEmailServiceURI + '/email/sendemail';
      const testRequest = httpTestingController.expectOne(serviceUri);
      testRequest.flush(emailModel);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(serviceUri);
      expect(testRequest.request.body).toEqual({
        toAddress: emailModel.toAddress,
        toName: emailModel.toName,
        fromAddress: emailModel.fromAddress,
        fromName: emailModel.fromName,
        subject: emailModel.subject,
        htmlContent: emailModel.htmlBody,
        attachments: emailModel.attachments,
        categories: [''],
      });
    });

    it('should catch error when the httpClient POST throws an error', () => {
      const service = TestBed.inject(SharedMepEmailService);
      const httpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = config.mantaEmailServiceURI + '/email/sendemail';

      let errors = [];
      service.sendEmail(<any>{}).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
    });
  });
});
