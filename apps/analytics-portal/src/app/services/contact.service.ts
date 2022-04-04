import { Injectable } from '@angular/core';
import { ContactViewModel } from '../models/contact-view-model';
import { StateService } from './state.service';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ErrorService } from './error.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ContactStatus } from '../models/contact-status';
import { CustomerService } from './customer.service';
import { CustomerRole } from '../models/customer-role';
import { InvitationMessageViewModel } from '../models/invitation-message-view-model';

@Injectable({
  providedIn: 'root'
})
export class ContactService {

  private requestOptions;

  constructor(
    public stateService: StateService,
    public customerService: CustomerService,
    public http: HttpClient
  ) { }

  public createContact(userId: string, contactId: string, message: string): Observable<any> {

    const messageObject = new InvitationMessageViewModel();
    messageObject.message = message.replace('\'', '\\');

    const url = environment.userServiceUrl + `Contact/User/${userId}/Contact/${contactId}`;
    return this.http.post(url,  messageObject)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getContacts(): Observable<ContactViewModel[]> {
    let url: string;
    const customerRole = this.customerService.getCustomerRoleFromString(this.stateService.currentUser.customerRole);
    if (customerRole === CustomerRole.manufacturer) {
      url = environment.userServiceUrl + `Contact/ManufacturerUser/${this.stateService.currentUser.userId}`;
    }
    if (customerRole === CustomerRole.contractor) {
      url = environment.userServiceUrl + `Contact/ContractorUser/${this.stateService.currentUser.userId}`;
    }
    return this.http.get<ContactViewModel[]>(url)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getContactStatusFromString(role: string): string {
    let result: string = null;
    for (const key in ContactStatus) {
      if (role.toLowerCase() === ContactStatus[key].toLowerCase()) {
        result = ContactStatus[key];
        break;
      }
    }
    return result;
  }

  public updateInvitation(invitationId: string, status: string, userGuid: string){
    const url = environment.userServiceUrl + `Contact/Invitations/Status/${invitationId}/${status}/${userGuid}`;
    return this.http.put(url, null)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }
}
