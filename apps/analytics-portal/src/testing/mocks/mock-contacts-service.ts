/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ContactViewModel } from '../../../src/app/models/contact-view-model';
import { RandomService } from '../../../src/app/services/random.service';
import { MockFactory } from '../mock-factory';
import * as faker from 'faker';
import { ContactStatus } from '../../../src/app/models/contact-status';

@Injectable({
  providedIn: 'root'
})
export class MockContactService {
  public baseUrl = `mock.contactsservice.url/Contact`;
  public contacts = new Array<ContactViewModel>();
  public readonly selectedContact$: Observable<ContactViewModel>;

  private readonly selectedContact = new BehaviorSubject<ContactViewModel>(
    this.getMockContact(ContactStatus.pending)
  );

  constructor(
    public randomService: RandomService,
  ) {
    this.selectedContact$ = this.selectedContact.asObservable();
  }

  public getMockContact(contactStatus: ContactStatus = null) {
    return {
      lastName: this.randomService.getRandomLastName(),
      firstName: this.randomService.getRandomFirstName(),
      address1: faker.address.streetAddress(),
      address2: null,
      city: faker.address.cityName(),
      dateRequested: new Date().toString(),
      inviteStatusTimestamp: new Date().toISOString(),
      message: faker.lorem.sentence(24),
      state: faker.address.stateAbbr(),
      zip: faker.address.zipCode(),
      companyName: faker.company.companyName(),
      email: faker.internet.email(),
      phone: faker.phone.phoneNumber(),
      inviteStatus: contactStatus?.toUpperCase(),
      suggestionReason: 'a suggestion reason',
      senderContactId: MockFactory.getMockUserContractor().userId,
      receiverContactId: MockFactory.getMockUserManufacturer().userId,
      mostRecentAdClickDate: new Date().toISOString(),
      adClickCount: 714,
      mostRecentSearchDate: new Date().toISOString(),
      contactStatus,
      displayName: null,
      displayCaption: null,
      detailDisplayCaption: null,
      invitationId: '79c8ba26-0666-498e-bbfd-2c0e2b2b9a3b'
    } as ContactViewModel;
  }

  public initializeContacts() {
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.accepted));
    this.contacts.push(this.getMockContact(ContactStatus.blocked));
    this.contacts.push(this.getMockContact(ContactStatus.blocked));
    this.contacts.push(this.getMockContact(ContactStatus.denied));
    this.contacts.push(this.getMockContact(ContactStatus.denied));
    this.contacts.push(this.getMockContact(ContactStatus.expired));
    this.contacts.push(this.getMockContact(ContactStatus.expired));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.pending));
    this.contacts.push(this.getMockContact(ContactStatus.removed));
    this.contacts.push(this.getMockContact(ContactStatus.removed));
    this.contacts.push(this.getMockContact(ContactStatus.revoked));
    this.contacts.push(this.getMockContact(ContactStatus.revoked));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
    this.contacts.push(this.getMockContact(ContactStatus.suggested));
  }

  public getContacts() {
    this.initializeContacts();
    return of(this.contacts);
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

  public updateInvitation(invitationId, status, userGuid) {
    return of(true);
  }

  public createContact(userId: string, contactId: string, message: string): Observable<any> {
    return of();
  }

}
