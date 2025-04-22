import { TestBed } from '@angular/core/testing';
import { SharedMepEmailService } from '@hcworkspace/shared-platform-mep-email-data-access';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SymbolRequest, SymbolRequestService } from './symbol-request.service';

describe('SymbolRequestService', () => {
  let service: SymbolRequestService;
  let mantaEmailService: SharedMepEmailService;

  beforeEach(() => {
    mantaEmailService = MockService(SharedMepEmailService, {
      sendEmail: jest.fn().mockName('SharedMepEmailService.sendEmail').mockReturnValue(of({})),
    });

    TestBed.configureTestingModule({
      providers: [SymbolRequestService, { provide: SharedMepEmailService, useValue: mantaEmailService }],
    });

    service = TestBed.inject(SymbolRequestService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('sendSymbolRequestEmail', () => {
    it('should call sendEmail with the correct parameters', (done) => {
      const request: SymbolRequest = {
        category: 'Test Category',
        description: 'Test Description',
        drawingPath: 'Test Drawing Path',
        imageDataUrl: ',Test Image Data URL',
        imageCenterX: 100,
        imageCenterY: 200,
        jobId: 'Test Job ID',
        otherDrawingPaths: ['Other Drawing Path 1', 'Other Drawing Path 2'],
        uniqueId: 'Test Unique ID',
        userEmail: 'user@mail.com',
        userRegion: 'Test Region',
      };

      service.sendSymbolRequestEmail(request).subscribe(() => {
        const emailBody = `
      <h2>New Symbol Request</h2>
      <ul>
      <li><p><strong>Request Id:</strong> ${request.uniqueId}</p></li>
      <li><p><strong>User Email:</strong> ${request.userEmail}</p></li>
      <li><p><strong>Region:</strong> ${request.userRegion}</p></li>
      <li><p><strong>Category:</strong> ${request.category}</p></li>
      <li><p><strong>Description:</strong> ${request.description}</p></li>
      <li><p><strong>Symbol Image:</strong><p>
      <ul>
      <li><p><strong>Content:</strong> See attachments</li>
      <li><p><strong>Left:</strong> ${request.imageCenterX}</p></li>
      <li><p><strong>Top:</strong> ${request.imageCenterY}</p></li>
      </ul>
      </li>
      <li><p><strong>Drawing:</strong> ${request.drawingPath}</p></li>
      <li><p><strong>Other drawings within the same job:</strong></p></li>
      <ul>
      <li>${request.otherDrawingPaths[0]}</li><li>${request.otherDrawingPaths[1]}</li>
      </ul></ul>`;

        const emailModel: MepEmailModel = {
          toAddress: service['SUBMISSION_EMAIL'],
          toName: service['SUBMISSION_EMAIL'],
          fromAddress: request.userEmail,
          fromName: request.userEmail,
          subject: `${request.uniqueId} AI Takeoff - New symbol request submitted`,
          htmlBody: emailBody,
          attachments: [
            {
              fileName: 'Symbol_Request_Image.png',
              fileData: request.imageDataUrl.split(',')[1],
            },
          ],
        } as MepEmailModel;

        expect(mantaEmailService.sendEmail).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(emailModel));

        done();
      });
    });
  });
});
