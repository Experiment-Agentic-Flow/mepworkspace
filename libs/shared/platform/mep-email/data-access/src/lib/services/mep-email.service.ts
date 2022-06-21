import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { MepEmailConfig } from '../config/mep-email.config';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';

@Injectable({
  providedIn: 'root',
})
export class SharedMepEmailService {
  mantaEmailServiceURI = '';

  constructor(private httpClient: HttpClient, private mepEmailConfig: MepEmailConfig) {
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

      attachments: [],
      categories: [''], // Doesn't send w/o a category
    };

    return this.httpClient.post<any>(this.mantaEmailServiceURI + '/emails/Email/sendemail', body);
  }
}
