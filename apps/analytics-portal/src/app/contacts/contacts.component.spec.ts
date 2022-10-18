import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { MockContactService } from '../../../src/testing/mocks/mock-contacts-service';
import { MockCustomerService } from '../../../src/testing/mocks/mock-customer.service';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { ContactStatus } from '../models/contact-status';
import { CustomerRole } from '../models/customer-role';
import { FilterPipe } from '../pipes/list-filter.pipe';
import { ContactService } from '../services/contact.service';
import { CustomerService } from '../services/customer.service';
import { StateService } from '../services/state.service';
import { SuggestedConnectionDetailComponent } from './components/suggested-connection-detail/suggested-connection-detail.component';

import { ContactsComponent } from './contacts.component';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let fixture: ComponentFixture<ContactsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ContactsComponent,
        FilterPipe,
        MockComponent(SuggestedConnectionDetailComponent)],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: ContactService, useClass: MockContactService }
      ],
      imports: [TabsModule.forRoot(), ReactiveFormsModule]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;
    component.suggestedInvitations = [];
    component.incomingInvitations = [];
    component.existingInvitations = [];
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the right number of contacts for contractor users when calling initialize()', () => {
    component.userRole = CustomerRole.contractor;
    component.initialize();

    expect(component.userRole).toBe(CustomerRole.contractor);
    expect(component.existingInvitations.length).toBe(8);
    expect(component.incomingInvitations.length).toBe(24);
    expect(component.suggestedInvitations.length).toBe(0);
  });

  it('should show the right number of contacts for manufacturer users when calling initialize()', () => {
    component.userRole = CustomerRole.manufacturer;
    component.initialize();

    expect(component.userRole).toBe(CustomerRole.manufacturer);
    expect(component.existingInvitations.length).toBe(8);
    expect(component.incomingInvitations.length).toBe(0);
    expect(component.suggestedInvitations.length).toBe(14);
  });

  it('should set the activeTab correctly when the existing tab is clicked', () => {
    fixture.detectChanges();
    component.setActiveTab('existing');
    expect(component.activeTab).toBe('existing');
  });

  it('should hide selected Contact', () => {
    component.hideSelected();
    expect(component.selectedExistingInvitation).toBe(null);
    expect(component.selectedIncomingInvitation).toBe(null);
    expect(component.selectedSuggestedInvitation).toBe(null);
  });

  it('should hide selected all but the selected Existing invitation when calling revealExistingInvitation()', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    component.revealExistingInvitation(mock);

    expect(component.selectedExistingInvitation).toBe(mock);
    expect(component.selectedIncomingInvitation).toBe(null);
    expect(component.selectedSuggestedInvitation).toBe(null);
  });

  it('should hide selected all but the selected Existing invitation when calling revealIncomingInvitation()', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    component.revealIncomingInvitation(mock);

    expect(component.selectedExistingInvitation).toBe(null);
    expect(component.selectedIncomingInvitation).toBe(mock);
    expect(component.selectedSuggestedInvitation).toBe(null);
  });

  it('should hide selected all but the selected Existing invitation when calling revealSuggestedInvitation()', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    component.revealSuggestedInvitation(mock);

    expect(component.selectedExistingInvitation).toBe(null);
    expect(component.selectedIncomingInvitation).toBe(null);
    expect(component.selectedSuggestedInvitation).toBe(mock);
  });

  it('should set the date fields to N/A if they are null', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.mostRecentAdClickDate = null;
    mock.mostRecentSearchDate = null;
    mock.contactStatus = ContactStatus.suggested;
    component.userRole = CustomerRole.manufacturer;
    const list = component.getSuggestedInvitations([mock]);

    expect(list).not.toBeNull();
    expect(list[0].mostRecentAdClickDate).toEqual('N/A');
    expect(list[0].mostRecentSearchDate).toEqual('N/A');
  });

  it('should set the fields to Pending Acceptance if the invitation to a contractor is pending', () => {
    const service = TestBed.inject(ContactService) as unknown as MockContactService;
    const mock = service.getMockContact();
    mock.contactStatus = ContactStatus.pending;
    mock.senderContactId = component.stateService.currentUser.userId;
    component.userRole = CustomerRole.manufacturer;
    const list = component.getExistingInvitations([mock]);

    expect(list).not.toBeNull();
    expect(list[0].city).toEqual('Pending Acceptance');
    expect(list[0].firstName).toEqual('Pending Acceptance');
  });

  it('should set error to false when closed', () => {
    component.closeError();
    expect(component.error).toEqual(false);
  });

  it('should set error to false when closed', () => {
    component.closeSuccess();
    expect(component.success).toEqual(false);
  });

  it('should set error to false when closed', () => {
    component.clearContact();
    expect(component.contactName).toEqual('');
  });

  it('should handle the status change event to true on success', () => {
    component.handleStatusChangeEvent(true);
    expect(component.selectedExistingInvitation).toBeNull();
  });

  it('should handle the status change event to false on fail', () => {
    const toastSpy = spyOn(component.toastService, 'error');
    component.handleStatusChangeEvent(false);
    expect(toastSpy).toHaveBeenCalledWith('Sorry, that action failed. Please try again.');
  });
});
