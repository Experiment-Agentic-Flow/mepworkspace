import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { MepEmailConfig } from '../config/mep-email.config';

@Injectable({
  providedIn: 'root',
})
export class SharedMepEmailService {
  mantaEmailServiceURI = '';

  constructor(
    private httpClient: HttpClient,
    private mepEmailConfig: MepEmailConfig
  ) {
    this.mantaEmailServiceURI = this.mepEmailConfig.mantaEmailServiceURI;
  }

  sendEmail(emailModel: MepEmailModel): Observable<any> {
    const body = {
      toAddress: emailModel.toAddress,
      toName: emailModel.toName,

      fromAddress: emailModel.fromAddress,
      fromName: emailModel.fromName,

      subject: emailModel.subject,

      htmlContent: emailModel.htmlBody,

      attachments: emailModel.attachments || [],
      categories: [''], // Doesn't send w/o a category
    };

    return this.httpClient.post<any>(this.mantaEmailServiceURI + '/email/sendemail', body);
  }
}
