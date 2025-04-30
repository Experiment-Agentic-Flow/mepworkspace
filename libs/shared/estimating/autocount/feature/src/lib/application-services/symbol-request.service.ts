import { Injectable } from '@angular/core';
import { SharedMepEmailService } from '@hcworkspace/shared-platform-mep-email-data-access';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { Observable } from 'rxjs';

export interface SymbolRequest {
  category: string;
  description: string;
  drawingPath: string;
  imageDataUrl: string;
  imageCenterX: number;
  imageCenterY: number;
  jobId: string;
  otherDrawingPaths: string[];
  uniqueId: string;
  userEmail: string;
  userRegion: string;
}

@Injectable({
  providedIn: 'root',
})
export class SymbolRequestService {
  private readonly SUBMISSION_EMAIL = 'construction-ai-takeoff-submissions-ug@trimble.com';

  constructor(private mantaEmailService: SharedMepEmailService) {}

  sendSymbolRequestEmail(request: SymbolRequest): Observable<any> {
    const emailSubject = `${request.uniqueId} AI Takeoff - New symbol request submitted`;

    // Format the email body HTML
    let emailBody = `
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
      <li><p><strong>Drawing:</strong> ${request.drawingPath}</p></li>`;

    if (request.otherDrawingPaths.length > 0) {
      emailBody += `
      <li><p><strong>Other drawings within the same job:</strong></p></li>
      <ul>
      ${request.otherDrawingPaths.map((path) => `<li>${path}</li>`).join('')}
      </ul>`;
    }

    emailBody += `</ul>`;

    const emailModel: MepEmailModel = {
      toAddress: this.SUBMISSION_EMAIL,
      toName: this.SUBMISSION_EMAIL,
      fromAddress: request.userEmail,
      fromName: request.userEmail,
      subject: emailSubject,
      htmlBody: emailBody,
      attachments: [
        {
          fileName: 'Symbol_Request_Image.png',
          fileData: request.imageDataUrl.split(',')[1],
        },
      ],
    };

    // Use Manta Email Service to send the email
    return this.mantaEmailService.sendEmail(emailModel);
  }
}
