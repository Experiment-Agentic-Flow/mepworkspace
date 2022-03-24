import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ContactStatus } from '../../../../../src/app/models/contact-status';
import { ContactViewModel } from '../../../../../src/app/models/contact-view-model';
import { ContactService } from '../../../../../src/app/services/contact.service';
import { StateService } from '../../../../../src/app/services/state.service';
import { MockContactService } from '../../../../../src/testing/mocks/mock-contacts-service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';

import { ContactDetailComponent } from './contact-detail.component';

describe('ContactDetailComponent', () => {
  let component: ContactDetailComponent;
  let fixture: ComponentFixture<ContactDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactDetailComponent],
      providers: [
        { provide: ContactService, useClass: MockContactService },
        { provide: StateService, useClass: MockStateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  const mockCallToNgOnChanges = (viewModel: ContactViewModel): void => {
    component.viewModel = viewModel;
    component.ngOnChanges({
      viewModel: new SimpleChange(viewModel, viewModel, true),
    });
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open mailto link', () => {
    const emailSpy = spyOn(window, 'open');
    component.emailLink();
    expect(emailSpy).toHaveBeenCalled();
  });

  it('should set the properties as expected with accepted status', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.accepted;
    mockCallToNgOnChanges(mock);

    expect(component.dateString).toEqual(new Date(mock.inviteStatusTimestamp));
    expect(component.showConnectedSince).toEqual(true);
    expect(component.showDisconnectButton).toEqual(true);
    expect(component.showDeclineButton).toEqual(false);
    expect(component.showAcceptButton).toEqual(false);
    expect(component.showConnectionRequestSent).toEqual(false);
    expect(component.showInvitationMessage).toEqual(false);
    expect(component.showContactInfoTable).toEqual(true);
    expect(component.showRevokeButton).toEqual(false);
  });

  it('should set the properties as expected with incoming status', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.incoming;
    mockCallToNgOnChanges(mock);

    expect(component.dateString).toEqual(new Date(mock.inviteStatusTimestamp));
    expect(component.showConnectedSince).toEqual(false);
    expect(component.showDisconnectButton).toEqual(false);
    expect(component.showDeclineButton).toEqual(true);
    expect(component.showAcceptButton).toEqual(true);
    expect(component.showConnectionRequestSent).toEqual(true);
    expect(component.showInvitationMessage).toEqual(true);
    expect(component.showContactInfoTable).toEqual(false);
    expect(component.showRevokeButton).toEqual(false);

    mock.message = null;
    mockCallToNgOnChanges(mock);
    expect(component.showInvitationMessage).toEqual(false);
  });

  it('should set the properties as expected with outgoing status', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.outgoing;
    mockCallToNgOnChanges(mock);

    expect(component.dateString).toEqual(new Date(mock.inviteStatusTimestamp));
    expect(component.showConnectedSince).toEqual(false);
    expect(component.showDisconnectButton).toEqual(false);
    expect(component.showDeclineButton).toEqual(false);
    expect(component.showAcceptButton).toEqual(false);
    expect(component.showConnectionRequestSent).toEqual(true);
    expect(component.showInvitationMessage).toEqual(true);
    expect(component.showContactInfoTable).toEqual(true);
    expect(component.showRevokeButton).toEqual(true);

    mock.message = null;
    mockCallToNgOnChanges(mock);
    expect(component.showInvitationMessage).toEqual(false);
  });

  // eslint-disable-next-line max-len
  it('should call update invitation with accepted and the correct invitation id when the accept button is pushed', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    const updateContactSpy = spyOn(component.contactService, 'updateInvitation').and.returnValue(of());

    mock.contactStatus = ContactStatus.incoming;
    mockCallToNgOnChanges(mock);
    fixture.detectChanges();

    fixture.debugElement.nativeElement.querySelector('#accept-btn').click();

    // eslint-disable-next-line max-len
    expect(updateContactSpy).toHaveBeenCalledWith(
      mock.invitationId,
      ContactStatus.accepted.toUpperCase(),
      component.stateService.currentUser.userId
    );
  });

  // eslint-disable-next-line max-len
  it('should call update invitation with denied and the correct invitation id when the decline button is pushed', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    const updateContactSpy = spyOn(component.contactService, 'updateInvitation').and.returnValue(of());

    mock.contactStatus = ContactStatus.incoming;
    mockCallToNgOnChanges(mock);
    fixture.detectChanges();

    fixture.debugElement.nativeElement.querySelector('#decline-btn').click();

    // eslint-disable-next-line max-len
    expect(updateContactSpy).toHaveBeenCalledWith(
      mock.invitationId,
      ContactStatus.denied.toUpperCase(),
      component.stateService.currentUser.userId
    );
  });

  // eslint-disable-next-line max-len
  it('should call update invitation with removed and the correct invitation id when the disconnect button is pushed', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    const updateContactSpy = spyOn(component.contactService, 'updateInvitation').and.returnValue(of());

    mock.contactStatus = ContactStatus.accepted;
    mockCallToNgOnChanges(mock);
    fixture.detectChanges();

    fixture.debugElement.nativeElement.querySelector('#disconnect-btn').click();

    // eslint-disable-next-line max-len
    expect(updateContactSpy).toHaveBeenCalledWith(
      mock.invitationId,
      ContactStatus.removed.toUpperCase(),
      component.stateService.currentUser.userId
    );
  });

  // eslint-disable-next-line max-len
  it('should call update invitation with revoked and the correct invitation id when the revoke button is pushed', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    const updateContactSpy = spyOn(component.contactService, 'updateInvitation').and.returnValue(of());

    mock.contactStatus = ContactStatus.outgoing;
    mockCallToNgOnChanges(mock);
    fixture.detectChanges();

    fixture.debugElement.nativeElement.querySelector('#revoke-btn').click();

    // eslint-disable-next-line max-len
    expect(updateContactSpy).toHaveBeenCalledWith(
      mock.invitationId,
      ContactStatus.revoked.toUpperCase(),
      component.stateService.currentUser.userId
    );
  });

  it('should call update invitation with block and the correct invitation id when the block button is pushed', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    const updateContactSpy = spyOn(component.contactService, 'updateInvitation').and.returnValue(of());

    mock.contactStatus = ContactStatus.accepted;
    mockCallToNgOnChanges(mock);
    fixture.detectChanges();

    fixture.debugElement.nativeElement.querySelector('#block-btn').click();

    // eslint-disable-next-line max-len
    expect(updateContactSpy).toHaveBeenCalledWith(
      mock.invitationId,
      ContactStatus.blocked.toUpperCase(),
      component.stateService.currentUser.userId
    );
  });

  it('should emit a true statusChange event if the status change was successful', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.incoming;
    mockCallToNgOnChanges(mock);

    const statusChangeSpy = spyOn(component.statusChangeEvent, 'emit');

    component.acceptInvite();
    expect(statusChangeSpy).toHaveBeenCalledWith(true);
  });

  it('should emit a false statusChange event if the status change was successful', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    component.contactService.updateInvitation = (invitationId, status, userGuid) => throwError('test error');

    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.incoming;
    mockCallToNgOnChanges(mock);

    const statusChangeSpy = spyOn(component.statusChangeEvent, 'emit');

    component.acceptInvite();
    expect(statusChangeSpy).toHaveBeenCalledWith(false);
  });
});
